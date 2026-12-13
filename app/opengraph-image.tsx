import { ImageResponse } from "next/og";
import { heroVersion, latestFlagship } from "@/lib/tracker";

export const alt = "Grok Tracker — suivi des versions";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const version = heroVersion(latestFlagship().name);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f3f1ec",
          color: "#0e0e0e",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 32 }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 99,
              background: "#ff4d1c",
              marginRight: 16,
            }}
          />
          Grok / Tracker
        </div>
        <div
          style={{
            display: "flex",
            marginTop: "auto",
            fontSize: 132,
            letterSpacing: -4,
            lineHeight: 0.9,
          }}
        >
          {`Grok ${version}`}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 32, color: "#6f6c66" }}>
          Suivi des versions
        </div>
      </div>
    ),
    { ...size },
  );
}
