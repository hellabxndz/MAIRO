// A local stand-in for Vercel Blob, for browser tests of uploads. The app
// talks to it only when started with
//   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_fakestore_e2e VERCEL_BLOB_API_URL=http://localhost:<port>
// which @vercel/blob honours itself; nothing in the app changes. Files live
// in memory and are served back at http://localhost:<port>/files/<pathname>.
//
//   node scripts/e2e/fake-blob.mjs 12113

import { createServer } from "node:http";

const port = Number(process.argv[2] ?? 12113);
const files = new Map();

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  if (req.method === "GET" && url.pathname.startsWith("/files/")) {
    const f = files.get(decodeURIComponent(url.pathname.slice(7)));
    if (!f) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": f.type, "access-control-allow-origin": "*" });
    return res.end(f.bytes);
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const pathname = url.searchParams.get("pathname") ?? url.pathname.replace(/^\//, "");
  if (req.method === "PUT" || req.method === "POST") {
    const type = req.headers["x-content-type"] ?? req.headers["content-type"] ?? "application/octet-stream";
    files.set(pathname, { bytes: Buffer.concat(chunks), type });
    const fileUrl = `http://localhost:${port}/files/${pathname}`;
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ url: fileUrl, downloadUrl: `${fileUrl}?download=1`, pathname, contentType: type, contentDisposition: "inline" }));
  }
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ blobs: [], hasMore: false }));
}).listen(port, () => console.log(`fake Blob on ${port}`));
