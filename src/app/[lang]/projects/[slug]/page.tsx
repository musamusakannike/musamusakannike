import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Magnetic from "@/components/Magnetic";
import { projects as projectsData } from "@/data/projects";
import {
  getDictionary,
  hasLocale,
  getDictionaryForLocale,
  locales,
  type Locale,
} from "../../dictionaries";

const SITE_URL = "https://www.codiac.online";

type Props = {
  params: Promise<{ lang: string; slug: string }>;
};

export function generateStaticParams() {
  return locales.flatMap((lang) =>
    projectsData.map((project) => ({
      lang,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};

  const baseProject = projectsData.find((p) => p.slug === slug);
  if (!baseProject) return {};

  const dict = await getDictionaryForLocale(lang as Locale);
  const localized =
    dict.projectItems[slug as keyof typeof dict.projectItems] || baseProject;
  const isArabic = lang === "ar";
  const url = `${SITE_URL}/${lang}/projects/${slug}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: `${localized.name} — ${localized.tagline}`,
    description: localized.description,
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en/projects/${slug}`,
        ar: `${SITE_URL}/ar/projects/${slug}`,
      },
    },
    openGraph: {
      type: "article",
      url,
      locale: isArabic ? "ar_SA" : "en_US",
      title: `${localized.name} — ${localized.tagline} | ${isArabic ? "موسى موسى كانيكي" : "Musa Musa Kannike"}`,
      description: localized.description,
      images: [
        {
          url: baseProject.image,
          width: baseProject.width,
          height: baseProject.height,
          alt: isArabic
            ? `لقطة من مشروع ${localized.name}`
            : `${localized.name} project screenshot`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${localized.name} — ${localized.tagline}`,
      description: localized.description,
      images: [baseProject.image],
    },
  };
}

const ExternalIcon = ({ isRtl }: { isRtl: boolean }) => (
  <svg
    className={`w-3.5 h-3.5 ${isRtl ? "me-1.5 -scale-x-100" : "ms-1.5"} inline shrink-0`}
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

export default async function ProjectPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();

  const currentIdx = projectsData.findIndex((p) => p.slug === slug);
  if (currentIdx === -1) notFound();

  const baseProject = projectsData[currentIdx];
  const prevProject =
    projectsData[(currentIdx - 1 + projectsData.length) % projectsData.length];
  const nextProject = projectsData[(currentIdx + 1) % projectsData.length];

  const dict = await getDictionary();
  const currentLang = lang as Locale;
  const isRtl = lang === "ar";
  const localized =
    dict.projectItems[slug as keyof typeof dict.projectItems] || baseProject;
  const prevLocalized =
    dict.projectItems[prevProject.slug as keyof typeof dict.projectItems] ||
    prevProject;
  const nextLocalized =
    dict.projectItems[nextProject.slug as keyof typeof dict.projectItems] ||
    nextProject;

  const url = `${SITE_URL}/${lang}/projects/${slug}`;

  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: localized.name,
    description: localized.description,
    url,
    image: `${SITE_URL}${baseProject.image}`,
    creator: {
      "@type": "Person",
      name: "Musa Musa Kannike",
      alternateName: isRtl ? "كودياك" : "Codiac",
      url: `${SITE_URL}/${lang}`,
    },
    keywords: localized.tags.join(", "),
    dateCreated: localized.year,
  };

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
      { "@type": "ListItem", position: 3, name: localized.name, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Navbar lang={currentLang} dict={dict.nav} />

      <main
        id="main-content"
        className="min-h-screen bg-[#F6F6F3] text-[#141414] pt-24 sm:pt-28"
      >
        <article className="py-12 lg:py-20 px-5 sm:px-8 lg:px-12">
          <div className="max-w-5xl mx-auto">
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
              <Link
                href={`/${lang}/projects`}
                className="hover:text-[#D9420A] transition-colors"
              >
                {dict.projects.breadcrumbProjects}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-[#141414]">{localized.name}</span>
            </nav>

            {/* Editorial Header */}
            <div className="mb-10 lg:mb-12">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[rgba(18,19,22,0.12)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#D9420A] mb-5 font-display">
                <span>{localized.role}</span>
                <span aria-hidden="true" className="text-[#686B72]">
                  ·
                </span>
                <span className="text-[#141414] tabular-nums">
                  {localized.year}
                </span>
              </div>

              <h1 className="text-[clamp(2.25rem,5.2vw,4.25rem)] font-bold leading-[1.06] tracking-[-0.025em] text-[#141414] font-display">
                {localized.name}
              </h1>
              <p className="text-[#54565B] text-[clamp(1.05rem,1.4vw,1.3rem)] font-medium mt-3 max-w-2xl">
                {localized.tagline}
              </p>
            </div>

            {/* Hero Media Frame */}
            <div className="relative w-full aspect-[16/10] rounded-3xl border border-[rgba(18,19,22,0.12)] bg-[#EFECE6] overflow-hidden mb-12 shadow-[0_24px_60px_-28px_rgba(18,19,22,0.2)]">
              <Image
                src={baseProject.image}
                alt={`${localized.name} — ${localized.tagline}`}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain p-4 sm:p-8"
                quality={80}
                decoding="async"
                preload={true}
              />
            </div>

            {/* Case Study Layout: Sticky Sidebar + Editorial Prose */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-16 border-b border-[rgba(18,19,22,0.12)]">
              <aside className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-2xl bg-white border border-[rgba(18,19,22,0.12)] p-6 flex flex-col gap-5">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#686B72] mb-1 font-display">
                      {isRtl ? "الدور" : "Role"}
                    </span>
                    <p className="text-sm font-semibold text-[#141414]">
                      {localized.role}
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#686B72] mb-1 font-display">
                      {isRtl ? "السنة" : "Year"}
                    </span>
                    <p className="text-sm font-semibold text-[#141414] tabular-nums">
                      {localized.year}
                    </p>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#686B72] mb-2 font-display">
                      {isRtl ? "التقنيات" : "Stack"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {localized.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[rgba(18,19,22,0.12)] bg-[#F6F6F3] px-2.5 py-1 text-[11px] font-medium text-[#141414]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  {localized.links.map((link, i) => (
                    <Magnetic key={link.label} strength={5} className="w-full">
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full inline-flex items-center justify-center rounded-full px-6 py-3 text-xs sm:text-sm font-semibold transition-colors duration-200 font-display ${
                          i === 0
                            ? "bg-[#121212] hover:bg-[#FF5A1F] text-[#F5F4F0]"
                            : "border border-[rgba(18,19,22,0.2)] bg-white hover:border-[#141414] text-[#141414]"
                        }`}
                      >
                        <span>{link.label}</span>
                        <ExternalIcon isRtl={isRtl} />
                      </a>
                    </Magnetic>
                  ))}
                </div>
              </aside>

              <div className="lg:col-span-8 flex flex-col gap-6 max-w-[68ch]">
                {localized.detail.map((paragraph, i) => (
                  <p
                    key={i}
                    className="text-[#35373C] text-[17px] leading-[1.82]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            {/* Previous / Next Case Study Navigation */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-10 border-b border-[rgba(18,19,22,0.12)]">
              <Link
                href={`/${lang}/projects/${prevProject.slug}`}
                className="group rounded-2xl bg-white border border-[rgba(18,19,22,0.12)] hover:border-[#141414] p-6 transition-colors"
              >
                <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#686B72] mb-2 font-display">
                  {isRtl ? "→" : "←"} {dict.projects.prevProject}
                </span>
                <span className="block text-lg font-bold text-[#141414] group-hover:text-[#D9420A] transition-colors font-display">
                  {prevLocalized.name}
                </span>
              </Link>

              <Link
                href={`/${lang}/projects/${nextProject.slug}`}
                className="group rounded-2xl bg-white border border-[rgba(18,19,22,0.12)] hover:border-[#141414] p-6 text-end transition-colors"
              >
                <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#686B72] mb-2 font-display">
                  {dict.projects.nextProject} {isRtl ? "←" : "→"}
                </span>
                <span className="block text-lg font-bold text-[#141414] group-hover:text-[#D9420A] transition-colors font-display">
                  {nextLocalized.name}
                </span>
              </Link>
            </div>

            {/* Back Link */}
            <div className="pt-8">
              <Link
                href={`/${lang}/projects`}
                className="inline-flex items-center font-semibold text-sm text-[#141414] hover:text-[#D9420A] transition-colors font-display"
              >
                {dict.projects.backToProjects}
              </Link>
            </div>
          </div>
        </article>
      </main>

      <Footer
        lang={currentLang}
        dict={dict.footer}
        navDict={dict.nav}
        isStandalone={true}
      />
    </>
  );
}
