import { createHash } from "node:crypto";
import { get, issueSignedToken, presignUrl } from "@vercel/blob";

const cookieName = "__Host-undertow";
const entry = "https://itsureal.com/club/delivery/";
const privateRead = {access: "private", useCache: false};
const deniedPage = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Private delivery</title><main><h1>Private delivery</h1><p>Open your personal invitation to access this room.</p><a href="' + entry + '">Enter your access code</a></main></html>';

async function read(pathname) {
  const blob = await get(pathname, privateRead);
  return blob?.statusCode === 200 ? new Response(blob.stream) : null;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Content-Security-Policy", "default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; media-src 'self' https://*.private.blob.vercel-storage.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
  const login = req.method === "POST";
  if (!login && req.method !== "GET" && req.method !== "HEAD") return res.status(405).setHeader("Allow","GET, HEAD, POST").end();
  if (login && !["https://itsureal.com","https://www.itsureal.com"].includes(req.headers.origin)) return res.status(403).end();
  let code;
  if (login) {
    if (!req.headers["content-type"]?.startsWith("application/x-www-form-urlencoded")) return res.status(415).end();
    const body = req.body;
    code = body && typeof body === "object" && !Buffer.isBuffer(body) ? body.code : new URLSearchParams(String(body ?? "")).get("code");
  } else {
    code = (req.headers.cookie || "").split(";").map(s => s.trim()).find(s => s.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  }
  if (typeof code !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(code)) return res.status(404).send(deniedPage);
  const hash = createHash("sha256").update(code).digest("hex");
  try {
    const record = await read("dj-invitations/" + hash + ".json");
    if (!record) return res.status(404).send(deniedPage);
    const grant = await record.json();
    if (login) {
      res.setHeader("Set-Cookie", cookieName + "=" + code + "; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=Lax");
      return res.redirect(303, "/api/special");
    }
    const asset = req.query.asset;
    if (asset !== undefined) {
      if (!["preview","mix","pack","stems"].includes(asset) || !Object.hasOwn(grant.assets,asset)) return res.status(404).end();
      const pathname = grant.assets[asset];
      const validUntil = Date.now() + 5 * 60_000;
      const operation = req.method === "HEAD" ? "head" : "get";
      const signing = await issueSignedToken({pathname,operations:[operation],validUntil});
      const {presignedUrl} = await presignUrl(signing,{access:"private",operation,pathname,validUntil});
      return res.redirect(307,presignedUrl);
    }
    const page = await read(grant.page);
    if (!page) return res.status(503).send("This delivery is temporarily unavailable.");
    return res.status(200).send(await page.text());
  } catch {
    return res.status(503).send("This delivery is temporarily unavailable.");
  }
}
