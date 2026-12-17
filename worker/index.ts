import { handleContact } from "./contact/handler";
import type { Env } from "./env";

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== "/api/contact") return env.ASSETS.fetch(request);
    if (request.method !== "POST") {
      return Response.json(
        { status: "error" },
        { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } },
      );
    }
    return handleContact(request, env);
  },
} satisfies ExportedHandler<Env>;
