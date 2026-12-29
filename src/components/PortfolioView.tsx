import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import About from "@/components/About";
// import Process from "@/components/Process";
import Stack from "@/components/Stack";
import Projects, { type PortfolioProject } from "@/components/Projects";
import { projects as projectsData } from "@/data/projects";
import Playground from "@/components/Playground";
import Experience from "@/components/Experience";
import Testimonials from "@/components/Testimonials";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import ScrollFX from "@/components/ScrollFX";
import type { Locale, Dictionary } from "@/app/[lang]/dictionaries";
import type { PortfolioTrack } from "@/data/tracks";
import { applyTrackToDictionary } from "@/data/trackContent";

type PortfolioViewProps = {
  lang: Locale;
  rawDict: Dictionary;
  track: PortfolioTrack;
};

export default function PortfolioView({ lang, rawDict, track }: PortfolioViewProps) {
  const dict = applyTrackToDictionary(rawDict, track, lang);

  // Send only rendered summaries to the client; full case studies stay server-side.
  const projectSummaries: PortfolioProject[] = projectsData
    .filter((project) => track === "all" || project.tracks.includes(track))
    .map((project) => {
      const item = dict.projectItems[project.slug as keyof typeof dict.projectItems] || project;
      return {
        id: project.id,
        slug: project.slug,
        image: project.image,
        width: project.width,
        height: project.height,
        tracks: project.tracks,
        name: item.name,
        tagline: item.tagline,
        description: item.description,
        role: item.role,
        year: item.year,
        tags: item.tags,
        links: item.links,
      };
    });

  const heroImages = projectSummaries.slice(0, 4).map((p) => ({
    src: p.image,
    name: p.name,
    width: p.width,
    height: p.height,
  }));

  return (
    <>
      <ScrollFX />
      <Navbar lang={lang} dict={dict.nav} currentTrack={track} />
      <main id="main-content" className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        <Hero lang={lang} dict={dict.hero} home={dict.home} currentTrack={track} images={heroImages} />
        <Marquee skills={dict.marquee} lang={lang} />
        <About lang={lang} dict={dict.about} home={dict.home} copyLabel={dict.nav.copyEmail} copiedLabel={dict.nav.copied} />
        {/* <Process home={dict.home} isRtl={lang === "ar"} /> */}
        <Stack lang={lang} dict={dict.stack} home={dict.home} />
        <Projects lang={lang} dict={dict.projects} home={dict.home} projects={projectSummaries} track={track} />
        <Playground dict={dict.home.playground} items={dict.marquee} />
        <Experience lang={lang} dict={dict.experience} />
        <Testimonials lang={lang} dict={dict.testimonials} />
        <CTA lang={lang} dict={dict.cta} home={dict.home} />
      </main>
      <Footer lang={lang} dict={dict.footer} navDict={dict.nav} currentTrack={track} />
    </>
  );
}
