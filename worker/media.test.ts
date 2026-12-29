import { expect, it } from "vitest";

import type { Env } from "./env";
import { serveMedia } from "./media";

const env = {
  ASSETS: {
    fetch: () =>
      Promise.resolve(new Response("0123456789", { headers: { "Content-Type": "video/mp4" } })),
  },
} as unknown as Env;

const get = (range?: string) =>
  serveMedia(
    new Request("https://danycb.com/media/a.mp4", { headers: range ? { Range: range } : {} }),
    env,
  );

it.each([
  ["bytes=0-1", "bytes 0-1/10", "01"],
  ["bytes=4-", "bytes 4-9/10", "456789"],
  ["bytes=8-99", "bytes 8-9/10", "89"],
  ["bytes=-3", "bytes 7-9/10", "789"],
  ["bytes=-99", "bytes 0-9/10", "0123456789"],
])("answers %s with that part of the file", async (range, contentRange, body) => {
  const response = await get(range);
  expect(response.status).toBe(206);
  expect(response.headers.get("Content-Range")).toBe(contentRange);
  expect(response.headers.get("Content-Length")).toBe(String(body.length));
  expect(response.headers.get("Content-Type")).toBe("video/mp4");
  expect(await response.text()).toBe(body);
});

it.each([undefined, "bytes=-", "bytes=0-1,4-5", "items=0-1"])(
  "sends the whole file for %s",
  async (range) => {
    const response = await get(range);
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("0123456789");
  },
);

it.each(["bytes=10-", "bytes=5-2", "bytes=-0"])("refuses %s", async (range) => {
  const response = await get(range);
  expect(response.status).toBe(416);
  expect(response.headers.get("Content-Range")).toBe("bytes */10");
});
