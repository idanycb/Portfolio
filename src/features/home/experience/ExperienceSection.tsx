import {
  ExperienceIcon,
  ExperienceNoteCircle,
  HomeSectionUnderline,
} from "@/components/svg/HomeDrawings";
import type { HomepageContent } from "@/content/home";
import { ResponsiveCopy } from "@/shared/responsive-copy";
import { SectionHeading } from "@/shared/section-heading";
import { SiteContainer } from "@/shared/site-container";

type ExperienceSectionProps = { content: HomepageContent["experience"] };

export function ExperienceSection({ content }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="border-ink bg-band tablet:py-16 layout:py-20 layout:pb-24 border-b-signature scroll-mt-32 py-11 pb-12"
    >
      <SiteContainer>
        <SectionHeading
          compact
          number="§2"
          title={content.heading}
          titleShort={content.headingShort}
          meta={content.range}
        />
        <HomeSectionUnderline kind="experience" className="layout:mt-4 mt-3" />
        {/* The exports draw this as a timeline: one dashed spine with dots on
            mobile, per-item dashed connectors beside the icons on desktop.
            Tablet keeps the spine and dots, with the dates in their own column.
            Neither export puts a rule between entries. */}
        <div className="tablet:mt-10 tablet:pl-0 layout:mt-12.5 relative mt-7.5 pl-8.5">
          <span
            aria-hidden
            className="border-connector layout:hidden tablet:left-48.75 border-l-signature absolute top-2.5 bottom-2.5 left-2.25 border-dashed"
          />
          <ol>
            {content.items.map((item, index) => {
              const isLast = index === content.items.length - 1;
              return (
                <li
                  key={item.organization}
                  className="tablet:grid tablet:grid-cols-[11rem_1fr] tablet:items-start tablet:gap-x-10 layout:grid-cols-[150px_132px_1fr] layout:gap-0 layout:pb-13.5 relative pb-8.5"
                >
                  <span
                    aria-hidden
                    className="border-ink bg-band layout:hidden tablet:left-47.5 tablet:top-2.5 border-signature absolute top-1.5 -left-7.5 h-2.75 w-2.75 rounded-full"
                  />
                  {!isLast ? (
                    <span
                      aria-hidden
                      className="border-connector layout:block border-l-signature absolute top-30 bottom-1.5 left-53.75 hidden border-dashed"
                    />
                  ) : null}

                  <div className="tablet:col-start-1 tablet:row-start-1 tablet:pt-2 tablet:text-right layout:pt-5.5 layout:pr-7">
                    <div className="text-ink layout:text-xs font-mono text-[0.6875rem] font-bold tracking-[0.13em]">
                      <ResponsiveCopy long={item.dates} short={item.datesShort} at="tablet" />
                    </div>
                    {item.meta ? (
                      <ResponsiveCopy
                        long={item.meta}
                        short={item.metaShort}
                        className="text-muted tablet:block mt-1.25 hidden font-mono text-[0.65625rem] tracking-[0.13em]"
                      />
                    ) : null}
                  </div>

                  <div className="layout:col-start-2 layout:row-start-1 layout:row-span-2 layout:flex layout:justify-center layout:pt-2 hidden">
                    <ExperienceIcon index={(index + 1) % 3} />
                  </div>

                  <div className="tablet:col-start-2 tablet:row-start-1 tablet:row-span-2 layout:col-start-3 layout:pt-3.5 layout:pl-3 min-w-0">
                    <div className="tablet:mt-0 mt-2 flex flex-col items-start gap-y-1">
                      <h3 className="font-display text-ink layout:max-w-[37.5rem] layout:text-[1.875rem] layout:leading-[1.06] layout:tracking-[-0.045em] text-[1.375rem] leading-[1.1] font-black tracking-[-0.04em] text-balance">
                        {item.organization}
                      </h3>
                      <ResponsiveCopy
                        long={item.role}
                        short={item.roleShort}
                        className="text-copy-muted layout:mt-3 layout:text-[0.8125rem] mt-1 font-mono text-[0.71875rem] font-bold tracking-[0.12em]"
                      />
                    </div>
                    {item.body ? (
                      <ResponsiveCopy
                        as="p"
                        long={item.body}
                        short={item.bodyShort}
                        className="text-copy-muted layout:mt-3 layout:text-[0.9375rem] layout:leading-[1.65] mt-2.5 max-w-[35rem] text-[0.90625rem] leading-[1.6] text-pretty"
                      />
                    ) : null}
                  </div>

                  {index === 0 ? (
                    <p
                      data-note=""
                      className="ink-note font-hand tablet:block text-copy-muted tablet:col-start-1 tablet:row-start-2 tablet:mt-3 tablet:text-right tablet:leading-[1.2] layout:pr-7 mt-2.5 hidden text-[17px] leading-tight"
                    >
                      <span className="relative mr-4 inline-block max-w-30">
                        {content.note}
                        <ExperienceNoteCircle className="text-ink -top-3.5 -left-5 h-[calc(100%+28px)] w-[calc(100%+46px)]" />
                      </span>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </SiteContainer>
    </section>
  );
}
