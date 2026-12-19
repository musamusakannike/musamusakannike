import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Inter,
  JetBrains_Mono,
  Cairo,
} from "next/font/google";
import { notFound } from "next/navigation";
import "@/app/globals.css";
import MotionProvider from "@/components/MotionProvider";
import {
  locales,
  hasLocale,
  getDictionaryForLocale,
  type Locale,
} from "./dictionaries";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: false,
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-sans-ar",
  display: "swap",
  preload: false,
});

const SITE_URL = "https://www.codiac.online";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};

  const dict = await getDictionaryForLocale(lang as Locale);
  const isArabic = lang === "ar";
  const url = `${SITE_URL}/${lang}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.meta.titleDefault,
      template: dict.meta.titleTemplate,
    },
    description: dict.meta.description,
    keywords: dict.meta.keywords,
    authors: [{ name: "Musa Musa Kannike" }],
    creator: "Musa Musa Kannike",
    robots: { index: true, follow: true },
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en`,
        ar: `${SITE_URL}/ar`,
        "x-default": `${SITE_URL}/en`,
      },
    },
    openGraph: {
      type: "website",
      locale: isArabic ? "ar_SA" : "en_US",
      url,
      siteName: isArabic
        ? "موسى موسى كانيكي — كودياك"
        : "Musa Musa Kannike — Codiac",
      title: dict.meta.ogTitle,
      description: dict.meta.ogDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.ogTitle,
      description: dict.meta.ogDescription,
      creator: "@musa_codes",
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) {
    notFound();
  }

  const isRtl = lang === "ar";
  const fontClasses = isRtl
    ? cairo.variable
    : `${bricolage.variable} ${inter.variable} ${jetbrainsMono.variable}`;

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Musa Musa Kannike",
    alternateName: isRtl ? "كودياك" : "Codiac",
    url: `${SITE_URL}/${lang}`,
    image: `${SITE_URL}/profile.jpeg`,
    jobTitle: isRtl
      ? "مطور فل ستاك للويب وتطبيقات الجوال"
      : "Fullstack Web & Mobile App Developer",
    sameAs: [
      "https://github.com/musamusakannike",
      "https://x.com/musa_codes",
      "https://www.linkedin.com/in/musa-musa-kannike-02604b418/",
    ],
    knowsAbout: [
      "Fullstack Web Development",
      "Mobile App Development",
      "TypeScript",
      "React",
      "Next.js",
      "React Native",
      "Node.js",
      "System Design",
      "UI/UX",
    ],
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: `${SITE_URL}/${lang}`,
    name: isRtl ? "موسى موسى كانيكي — كودياك" : "Musa Musa Kannike — Codiac",
    publisher: { "@id": `${SITE_URL}/#person` },
  };

  const profilePageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/#profilepage`,
    url: `${SITE_URL}/${lang}`,
    mainEntity: { "@id": `${SITE_URL}/#person` },
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <html
      lang={lang}
      dir={isRtl ? "rtl" : "ltr"}
      className={fontClasses}
      suppressHydrationWarning
    >
      <body
        id="top"
        className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#141414]"
      >
        <div aria-hidden="true" className="grain" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,n=navigator,c=n.connection,r=matchMedia('(prefers-reduced-motion: reduce)').matches,m=matchMedia('(max-width: 1023px)').matches,f=matchMedia('(hover: hover) and (pointer: fine)').matches,s=c&&(c.saveData||c.effectiveType==='slow-2g'||c.effectiveType==='2g'),l=n.hardwareConcurrency<4||(n.deviceMemory&&n.deviceMemory<4)||s||m||!f;d.dataset.motionTier=r?'reduced':l?'lite':'full';if(sessionStorage.getItem('codiac_intro_seen')||r||l){d.classList.add('intro-skip')}}catch(e){document.documentElement.dataset.motionTier='lite';document.documentElement.classList.add('intro-skip')}`,
          }}
        />
        <noscript>
          <style>{`.intro-curtain{display:none!important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(profilePageJsonLd),
          }}
        />
        <MotionProvider lang={lang as Locale}>{children}</MotionProvider>
      </body>
    </html>
  );
}
