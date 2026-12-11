import { NextRequest, NextResponse } from "next/server";

function esc(str: string): string {
  return str.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c] || c));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = esc((searchParams.get("title") || "AscendPath Course").slice(0, 42));
  const tag = esc((searchParams.get("tag") || "EdTech Mastery").slice(0, 28));
  const c1 = (searchParams.get("c1") || "0f172a").replace(/[^a-fA-F0-9]/g, "").slice(0, 6) || "0f172a";
  const c2 = (searchParams.get("c2") || "6d28d9").replace(/[^a-fA-F0-9]/g, "").slice(0, 6) || "6d28d9";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#${c1}"/>
      <stop offset="100%" stop-color="#${c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.2" r="0.55">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="450" fill="url(#g)"/>
  <rect width="800" height="450" fill="url(#glow)"/>
  <circle cx="690" cy="95" r="120" fill="#ffffff" fill-opacity="0.06"/>
  <circle cx="720" cy="360" r="160" fill="#a78bfa" fill-opacity="0.08"/>
  <rect x="44" y="42" rx="14" ry="14" width="210" height="34" fill="#ffffff" fill-opacity="0.14"/>
  <text x="62" y="64" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="700" fill="#fbbf24">${tag.toUpperCase()}</text>
  <text x="44" y="210" font-family="system-ui, -apple-system, sans-serif" font-size="40" font-weight="800" fill="#ffffff">${title}</text>
  <rect x="44" y="240" width="96" height="5" rx="2.5" fill="#f59e0b"/>
  <text x="44" y="290" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="500" fill="#e2e8f0">Live Classes  •  Recorded HD Lectures  •  Notes</text>
  <text x="44" y="405" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="700" fill="#cbd5e1" letter-spacing="1.5">ASCENDPATH ACADEMY</text>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
