import type { MetadataRoute } from "next";

import { homeContent } from "@/content/home";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${homeContent.profile.website}/sitemap.xml`,
  };
}
