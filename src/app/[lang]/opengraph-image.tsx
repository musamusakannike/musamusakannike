import { ImageResponse } from "next/og";

export const alt = "Musa Musa Kannike — Fullstack Web & Mobile App Developer, Codiac";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "ar" }];
}

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-start",
          background: "#111214",
          padding: "76px 84px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              borderRadius: 999,
              background: "#FF6B4A",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 22,
              color: "#111214",
            }}
          >
            MK
          </div>
          <span
            style={{
              color: "#F5F4F0",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3,
            }}
          >
            CODIAC
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 70,
            fontWeight: 700,
            lineHeight: 1.06,
            letterSpacing: -1.5,
          }}
        >
          <span style={{ color: "#F5F4F0" }}>Building things</span>
          <span style={{ color: "#A8AAB0" }}>that actually</span>
          <span style={{ color: "#FF6B4A" }}>work.</span>
        </div>

        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(245, 244, 240, 0.16)",
            paddingTop: 28,
            color: "#A8AAB0",
            fontSize: 24,
          }}
        >
          <span>Musa Musa Kannike — Fullstack Web & Mobile Developer</span>
          <span style={{ color: "#F5F4F0" }}>codiac.online</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
