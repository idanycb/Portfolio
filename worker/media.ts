import type { Env } from "./env";

// Safari only plays video from servers that answer byte ranges, and static assets don't:
// https://developers.cloudflare.com/cache/troubleshooting/mp4-videos-on-ios-and-safari/
export async function serveMedia(request: Request, env: Env): Promise<Response> {
  const asset = await env.ASSETS.fetch(request);
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
  if (request.method !== "GET" || asset.status !== 200 || !range || (!range[1] && !range[2])) {
    return asset;
  }

  const file = await asset.arrayBuffer();
  const size = file.byteLength;
  const [start, end] = range[1]
    ? [Number(range[1]), range[2] ? Math.min(Number(range[2]), size - 1) : size - 1]
    : [Math.max(size - Number(range[2]), 0), size - 1];
  const headers = new Headers(asset.headers);
  headers.set("Accept-Ranges", "bytes");
  if (start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.delete("Content-Length");
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}
