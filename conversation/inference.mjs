import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createWriteStream } from "node:fs";
import { access, readFile, rename, rm } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { Transform, Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const weights = "Qwen3-0.6B-Q4_K_M.gguf";
const digest = "ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a";
const source = "https://huggingface.co/unsloth/Qwen3-0.6B-GGUF/resolve/50968a4468ef4233ed78cd7c3de230dd1d61a56b/" + weights;

let loading;
let inUse = false;

async function load() {

  const file = join(tmpdir(), weights);
  try { await access(file); }
  catch {
    const pending = file + "." + process.pid;
    try {
      const response = await fetch(source, {signal:AbortSignal.timeout(65000)});
      if (!response.ok) throw new Error("Model download " + response.status);
      const sha = createHash("sha256");
      const hash = new Transform({transform(chunk, enc, done) {sha.update(chunk); done(null, chunk);}});
      await pipeline(Readable.fromWeb(response.body), hash, createWriteStream(pending));
      if (sha.digest("hex") !== digest) throw new Error("Model checksum mismatch");
      await rename(pending, file);
    } finally { await rm(pending, {force:true}); }
  }
  return file;
}

export async function generate(messages) {
  if (inUse) return null;
  inUse = true;
  try {
    loading ??= load().catch(e => {loading = undefined; throw e;});
    const file = await loading;
    const plain = text => text.replace(/<\|[^>]{0,80}\|>|<\/?think>/gi, "");
    const prompt = messages.map(m => "<|im_start|>" + m.role + "\n" + plain(m.content) + "<|im_end|>\n").join("") + "<|im_start|>assistant\n<think>\n\n</think>\n\n";
    const output = join(tmpdir(), "reply-" + randomUUID());
    try {
      const lib = fileURLToPath(new URL("./lib/", import.meta.url));
      const script = fileURLToPath(new URL("./worker.mjs", import.meta.url));
      const env = {PATH:process.env.PATH, LANG:"C.UTF-8", TMPDIR:tmpdir(),
        OMP_NUM_THREADS:"1", OMP_THREAD_LIMIT:"1", OPENBLAS_NUM_THREADS:"1",
        LD_LIBRARY_PATH:lib + ":" + (process.env.LD_LIBRARY_PATH || "")};
      await new Promise((resolve,reject) => {
        const child = execFile(process.execPath,[script,file,output], {
          timeout:95000, maxBuffer:1024*1024, env
        }, (err) => err ? reject(new Error("Inference process failed " + (err.signal || err.code))) : resolve());
        child.stdin.on("error",() => {});
        child.stdin.end(prompt);
      });
      return await readFile(output, "utf8");
    } finally {
      await rm(output, {force:true});
    }
  } finally { inUse = false; }
}
