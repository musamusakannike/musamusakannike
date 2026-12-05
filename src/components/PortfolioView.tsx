import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
import Stack from "@/components/Stack";
import Projects, { type ProjectSummaryItem } from "@/components/Projects";
import Experience from "@/components/Experience";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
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
        <About
          lang={lang}
          dict={dict.about}
          copyLabel={dict.nav.copyEmail}
          copiedLabel={dict.nav.copied}
        />
        <Stack lang={lang} dict={dict.stack} />
        <Projects
          lang={lang}
          dict={dict.projects}
          projectItems={projectSummaries}
          track={track}
        />
        <Experience lang={lang} dict={dict.experience} />
        <Testimonials lang={lang} dict={dict.testimonials} />
        <CTA lang={lang} dict={dict.cta} />
      </main>
      <Footer
        lang={lang}
        dict={dict.footer}
        navDict={dict.nav}
        currentTrack={track}
      />
    </>
  );
}
