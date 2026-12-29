import { handleContact } from "./contact/handler";
import type { Env } from "./env";
import { serveMedia } from "./media";

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/media/")) return serveMedia(request, env);
    if (pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") {
      return Response.json(
        { status: "error" },
        { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } },
      );
    }
    return handleContact(request, env);
  },
} satisfies ExportedHandler<Env>;
