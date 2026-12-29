import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import { projects as projectsData } from "@/data/projects";
import {
  getDictionary,
  hasLocale,
  getDictionaryForLocale,
  type Locale,
} from "../dictionaries";
import {
  PORTFOLIO_TRACKS,
  TRACK_LIST,
  TRACK_DEFINITIONS,
  type PortfolioTrack,
} from "@/data/tracks";

const SITE_URL = "https://www.codiac.online";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams?: Promise<{ track?: string }>;
};

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const queryTrack = resolvedSearchParams.track;
  const track =
    queryTrack && (PORTFOLIO_TRACKS as readonly string[]).includes(queryTrack)
      ? (queryTrack as PortfolioTrack)
      : "all";

  const dict = await getDictionaryForLocale(lang as Locale);
  const isArabic = lang === "ar";
  const trackSuffix =
    track !== "all"
      ? ` — ${isArabic ? TRACK_DEFINITIONS[track]?.labelAr : TRACK_DEFINITIONS[track]?.labelEn}`
      : "";
  const title = isArabic
    ? `كافة المشاريع${trackSuffix} | موسى موسى كانيكي`
    : `Projects${trackSuffix} | Musa Musa Kannike`;
  const description = dict.projects.allWorkSubheading;
  const url = `${SITE_URL}/${lang}/projects${track !== "all" ? `?track=${track}` : ""}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/projects${track !== "all" ? `?track=${track}` : ""}`,
        ar: `${SITE_URL}/ar/projects${track !== "all" ? `?track=${track}` : ""}`,
      },
    },
    openGraph: {
      type: "website",
      url,
      locale: isArabic ? "ar_SA" : "en_US",
      title,
      description,
      images: [
        {
          url: "/profile.jpeg",
          width: 1200,
          height: 1500,
          alt: isArabic
            ? "موسى موسى كانيكي — مطور فل ستاك للويب والجوال"
            : "Musa Musa Kannike — Fullstack Web & Mobile App Developer",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/profile.jpeg"],
    },
  };
}

const ExternalIcon = ({ isRtl }: { isRtl: boolean }) => (
  <svg
    className={`w-3.5 h-3.5 ${isRtl ? "me-1 -scale-x-100" : "ms-1"} inline shrink-0`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    aria-hidden="true"
  >
    <path
      d="M7 17L17 7M17 7H7M17 7V17"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default async function ProjectsPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }

  const resolvedSearchParams = searchParams ? await searchParams : {};
  const queryTrack = resolvedSearchParams.track;
  const currentTrack: PortfolioTrack =
    queryTrack && (PORTFOLIO_TRACKS as readonly string[]).includes(queryTrack)
      ? (queryTrack as PortfolioTrack)
      : "all";

  const dict = await getDictionary();
  const currentLang = lang as Locale;
  const isRtl = lang === "ar";
  const eyebrowLabel = dict.projects.allWorkTag.replace(/^\/\/\s*/, "");

  const displayedProjects = projectsData.filter(
    (p) => currentTrack === "all" || p.tracks.includes(currentTrack),
  );

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: dict.projects.breadcrumbHome,
        item: `${SITE_URL}/${lang}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: dict.projects.breadcrumbProjects,
        item: `${SITE_URL}/${lang}/projects`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Navbar lang={currentLang} dict={dict.nav} currentTrack={currentTrack} />

      <main
        id="main-content"
        className="min-h-screen bg-[#F6F6F3] text-[#141414] pt-24 sm:pt-28"
      >
        <section className="py-12 lg:py-20 px-5 sm:px-8 lg:px-12 w-full">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb */}
            <nav
              aria-label={isRtl ? "مسار التنقل" : "Breadcrumb"}
              className="mb-8 pb-4 border-b border-[rgba(18,19,22,0.12)] text-xs font-semibold uppercase tracking-[0.12em] text-[#54565B] font-display flex items-center flex-wrap gap-2"
            >
              <Link
                href={`/${lang}`}
                className="hover:text-[#D9420A] transition-colors"
              >
                {dict.projects.breadcrumbHome}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#141414]">
                {dict.projects.breadcrumbProjects}
              </span>
              {currentTrack !== "all" && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="text-[#D9420A]">
                    {isRtl
                      ? TRACK_DEFINITIONS[currentTrack]?.labelAr
                      : TRACK_DEFINITIONS[currentTrack]?.labelEn}
                  </span>
                </>
              )}
            </nav>

            <div className="mb-10 lg:mb-12">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#D9420A] mb-3 font-display">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#FF5A1F]"
                  aria-hidden="true"
                />
                {eyebrowLabel}
              </span>
              <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#141414] font-display">
                {dict.projects.allWorkHeading}
              </h1>
              <p className="text-[#54565B] text-[clamp(1rem,1.2vw,1.125rem)] leading-[1.7] mt-3 max-w-2xl">
                {dict.projects.allWorkSubheading}
              </p>
            </div>

            {/* Track Filter Pills */}
            <div className="flex flex-wrap items-center gap-2 mb-12">
              {TRACK_LIST.map((t) => {
                const isActive = currentTrack === t.id;
                const count = projectsData.filter(
                  (p) => t.id === "all" || p.tracks.includes(t.id),
                ).length;
                const href =
                  t.id === "all"
                    ? `/${lang}/projects`
                    : `/${lang}/projects?track=${t.id}`;
                return (
                  <Link
                    key={t.id}
                    href={href}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-[13px] font-semibold border transition-colors font-display ${
                      isActive
                        ? "bg-[#121212] text-[#F5F4F0] border-[#121212]"
                        : "bg-white text-[#54565B] border-[rgba(18,19,22,0.14)] hover:border-[#141414] hover:text-[#141414]"
                    }`}
                  >
                    <span>{isRtl ? t.labelAr : t.labelEn}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                        isActive
                          ? "bg-[#FF7A3D] text-[#121212]"
                          : "bg-[#EFECE6] text-[#141414]"
                      }`}
                    >
                      {count}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Editorial Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {displayedProjects.map((project, index) => {
                const localized =
                  dict.projectItems[
                    project.slug as keyof typeof dict.projectItems
                  ] || project;
                return (
                  <Reveal key={project.id} delay={(index % 3) * 60}>
                    <article className="flex flex-col h-full rounded-3xl bg-white border border-[rgba(18,19,22,0.12)] overflow-hidden group hover:border-[rgba(18,19,22,0.28)] transition-colors duration-300">
                      <Link
                        href={`/${lang}/projects/${project.slug}`}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="relative w-full aspect-[16/10] overflow-hidden bg-[#EFECE6] block"
                      >
                        <Image
                          src={project.image}
                          alt={`${localized.name} — ${localized.tagline}`}
                          fill
                          preload={index === 0}
                          quality={75}
                          decoding="async"
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-contain p-3 sm:p-4 transition-transform duration-500 group-hover:scale-[1.015]"
                        />
                        <span className="absolute top-3 start-3 rounded-full bg-[#121212]/85 text-[#F5F4F0] px-2.5 py-1 text-[11px] font-semibold tabular-nums font-display">
                          {String(index + 1).padStart(2, "0")} ·{" "}
                          {localized.year}
                        </span>
                      </Link>

                      <div className="flex flex-col gap-3 p-6 flex-1">
                        <div>
                          <h2 className="font-bold text-[#141414] text-xl font-display">
                            <Link
                              href={`/${lang}/projects/${project.slug}`}
                              className="hover:text-[#D9420A] transition-colors"
                            >
                              {localized.name}
                            </Link>
                          </h2>
                          <p className="text-[#D9420A] text-xs font-semibold mt-0.5">
                            {localized.tagline}
                          </p>
                        </div>

                        <p className="text-[#54565B] text-sm leading-relaxed flex-1">
                          {localized.description}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {localized.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F6F6F3] px-2.5 py-0.5 text-[11px] font-medium text-[#54565B]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[rgba(18,19,22,0.1)] mt-auto">
                          <Link
                            href={`/${lang}/projects/${project.slug}`}
                            className="text-xs font-bold text-[#D9420A] hover:text-[#141414] transition-colors uppercase font-display"
                          >
                            {dict.projects.caseStudy}
                          </Link>
                          {localized.links.map((link) => (
                            <a
                              key={link.label}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-semibold text-[#141414] hover:text-[#D9420A] transition-colors inline-flex items-center"
                            >
                              {link.label}
                              <ExternalIcon isRtl={isRtl} />
                            </a>
                          ))}
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer
        lang={currentLang}
        dict={dict.footer}
        navDict={dict.nav}
        currentTrack={currentTrack}
        isStandalone={true}
      />
    </>
  );
}
