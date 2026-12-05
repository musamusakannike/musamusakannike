import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Stack from "@/components/Stack";
import {
  LazyAbout,
  LazyProjects,
  LazyExperience,
  LazyTestimonials,
  LazyCTA,
  LazyFooter,
} from "@/components/LazySections";
import type { ProjectSummaryItem } from "@/components/Projects";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import { applyTrackToDictionary } from "@/data/trackContent";

type PortfolioViewProps = {
  lang: Locale;
  rawDict: Dictionary;
  track: PortfolioTrack;
};

export default function PortfolioView({
  lang,
  rawDict,
  track,
}: PortfolioViewProps) {
  const dict = applyTrackToDictionary(rawDict, track, lang);

  // Omit full case study prose arrays from the landing page RSC payload
  const projectSummaries = Object.fromEntries(
    Object.entries(dict.projectItems).map(([slug, item]) => [
      slug,
      {
        name: item.name,
        tagline: item.tagline,
        description: item.description,
        role: item.role,
        year: item.year,
        tags: item.tags,
        links: item.links,
      } satisfies ProjectSummaryItem,
    ])
  );

  return (
    <>
      <Navbar lang={lang} dict={dict.nav} currentTrack={track} />
      <main id="main-content" className="min-h-screen bg-[#F8F7F4] text-[#121316]">
        <Hero lang={lang} dict={dict.hero} currentTrack={track} />
        <Marquee skills={dict.marquee} />
        <LazyAbout
          lang={lang}
          dict={dict.about}
          copyLabel={dict.nav.copyEmail}
          copiedLabel={dict.nav.copied}
        />
        <Stack lang={lang} dict={dict.stack} />
        <LazyProjects
          lang={lang}
          dict={dict.projects}
          projectItems={projectSummaries}
          track={track}
        />
        <LazyExperience lang={lang} dict={dict.experience} />
        <LazyTestimonials lang={lang} dict={dict.testimonials} />
        <LazyCTA lang={lang} dict={dict.cta} />
      </main>
      <LazyFooter
        lang={lang}
        dict={dict.footer}
        navDict={dict.nav}
        currentTrack={track}
      />
    </>
  );
}
