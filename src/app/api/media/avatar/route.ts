import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawName = searchParams.get("name") || "AP";
  const bg = (searchParams.get("bg") || "4c1d95").replace(/[^a-fA-F0-9]/g, "").slice(0, 6) || "4c1d95";
  const initials = rawName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "AP";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <defs>
    <linearGradient id="ag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#${bg}"/>
    </linearGradient>
  </defs>
  <rect width="160" height="160" rx="80" fill="url(#ag)"/>
  <circle cx="80" cy="80" r="74" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="2"/>
  <text x="80" y="94" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="800" fill="#ffffff">${initials}</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
