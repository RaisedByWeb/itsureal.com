import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { pickSongs } from "../song-picker.mjs";

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && !["https://itsureal.com", "https://www.itsureal.com", "https://ureal-listening-board.vercel.app"].includes(origin)) {
    return res.status(403).json({ error: "Unrecognized browser origin." });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use an MCP client with Streamable HTTP and POST to this URL." });
  }
  const server = new McpServer({ name: "ureal-song-picker", version: "1.0.0" });
  server.registerTool("choose_ureal_song", {
    title: "Choose a song from Scared of the Dark",
    description: "Match an English listener request to Ureal’s nine-track album using the artist’s published accounts. Returns a playable excerpt, master time, full recording and sources. An empty match is possible.",
    inputSchema: { request: z.string().trim().min(1).max(800), limit: z.number().int().min(1).max(3).default(1) },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ request, limit }) => {
    const result = pickSongs(request, limit);
    return { content: [{ type: "text", text: JSON.stringify(result) }], structuredContent: result };
  });
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.once("close", () => { void server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
