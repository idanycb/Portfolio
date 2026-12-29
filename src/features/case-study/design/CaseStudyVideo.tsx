import type { CaseStudySectionData } from "@/content/case-studies";
import { ResponsiveCopy } from "@/shared/responsive-copy";
import { SiteVideo } from "@/shared/site-video";

export function CaseStudyVideo({ video }: { video: NonNullable<CaseStudySectionData["video"]> }) {
  return (
    <figure className="mt-7">
      <SiteVideo video={video} />
      <figcaption className="border-ink text-muted layout:text-[0.59375rem] mt-2.5 flex justify-between border-t pt-1.5 font-mono text-[0.5625rem] tracking-[0.16em]">
        <span>VIDEO</span>
        <ResponsiveCopy
          long={video.caption}
          short={video.captionShort}
          className="text-copy-muted"
        />
      </figcaption>
    </figure>
  );
}
