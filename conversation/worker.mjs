import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const { LlamaContext } = require("@fugood/node-llama-linux-x64");
const chunks = [];
for await (const chunk of process.stdin) chunks.push(chunk);
const prompt = Buffer.concat(chunks).toString("utf8");

const context = new LlamaContext({
  model:process.argv[2], n_ctx:3072, n_threads:1, n_batch:128, n_gpu_layers:0, use_mmap:true
});
const result = await context.completion({
  prompt, n_predict:88, temperature:0.55, top_p:0.9, n_threads:1, stop:["<|im_end|>","<|im_start|>"]
}, () => {});
await writeFile(process.argv[3], result.text.trim(), {mode:0o600});
process.exit(0);
