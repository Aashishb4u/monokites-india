import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Monokite India — original Monokite products with All India Delivery";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const red = "#da2118";
const ink = "#1d1b19";
const file = (p: string) => readFile(join(process.cwd(), p));
const dataUri = async (p: string, type: string) => `data:${type};base64,${(await file(p)).toString("base64")}`;

export default async function Image() {
  const [logo, photo, semibold, extrabold] = await Promise.all([
    dataUri("public/brand/logo.png", "image/png"),
    dataUri("public/hero/hero-1.jpg", "image/jpeg"),
    file("assets/og/poppins-latin-600-normal.woff"),
    file("assets/og/poppins-latin-800-normal.woff"),
  ]);
  const chip = (text: string) => (
    <div style={{ display: "flex", alignItems: "center", height: 50, flexShrink: 0, whiteSpace: "nowrap", padding: "0 20px", borderRadius: 25, border: `2px solid ${ink}`, fontSize: 20, fontWeight: 600, color: ink }}>{text}</div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fff", fontFamily: "Poppins" }}>
        <div style={{ width: 680, height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 56px 0 64px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={300} height={131} alt="" style={{ marginLeft: -10 }} />
          <div style={{ display: "flex", flexDirection: "column", marginTop: 34, fontSize: 48, fontWeight: 800, lineHeight: 1.1, color: ink, letterSpacing: -1 }}>
            <span>Original Monokite.</span>
            <span style={{ color: red }}>Delivered across India.</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginTop: 34 }}>
            {chip("100% Original")}
            {chip("Fixed prices")}
            {chip("Pay after delivery")}
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", position: "relative", borderLeft: `14px solid ${red}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} width={506} height={630} alt="" style={{ objectFit: "cover", objectPosition: "70% 50%" }} />
          <div style={{ position: "absolute", left: 28, bottom: 28, display: "flex", padding: "12px 22px", borderRadius: 14, background: red, color: "#fff", fontSize: 24, fontWeight: 600 }}>
            Book on Instagram
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Poppins", data: semibold, weight: 600, style: "normal" },
        { name: "Poppins", data: extrabold, weight: 800, style: "normal" },
      ],
    },
  );
}
