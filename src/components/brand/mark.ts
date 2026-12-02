/**
 * ResolveX mark geometry (48×48): a rounded diamond — four soft lobes — with
 * a four-point star cut out of the centre. Shared by the website, the
 * favicon/OG image and the icon generator, so every surface matches.
 */

// Rounded square (side 31, r=11.5) rotated 45° about the centre, as a path.
export const MARK_OUTER =
  "M32.13 10.21 L37.79 15.87 C42.28 20.36 42.28 27.64 37.79 32.13 L32.13 37.79 C27.64 42.28 20.36 42.28 15.87 37.79 L10.21 32.13 C5.72 27.64 5.72 20.36 10.21 15.87 L15.87 10.21 C20.36 5.72 27.64 5.72 32.13 10.21 Z";

// Four-point star, tips pointing at the diamond's corners.
export const MARK_STAR = "M24 13.2 Q25.5 22.5 34.8 24 Q25.5 25.5 24 34.8 Q22.5 25.5 13.2 24 Q22.5 22.5 24 13.2 Z";

// Ribbon folds: one wedge per lobe (clipped to the outer shape); alternate
// light/dark so the lobes read as a band folding over itself.
export const MARK_FOLDS = [
  "M24 13.2 Q25.5 22.5 34.8 24 L48 24 L48 0 L24 0 Z",
  "M34.8 24 Q25.5 25.5 24 34.8 L24 48 L48 48 L48 24 Z",
  "M24 34.8 Q22.5 25.5 13.2 24 L0 24 L0 48 L24 48 Z",
  "M13.2 24 Q22.5 22.5 24 13.2 L24 0 L0 0 L0 24 Z",
];

export const BRAND = {
  blue: "#1d6bff",
  blueDeep: "#0a4fd8",
  blueLight: "#8ec5ff",
  sky: "#cfe4ff",
  ink: "#0b1220",
};

/** Standalone SVG string for scripts, favicons and image generation. */
export function markSvg({ size = 48, mono }: { size?: number; mono?: string } = {}) {
  const fill = mono ?? "url(#rxg)";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}">
<defs>
  <linearGradient id="rxg" x1="9" y1="7" x2="40" y2="42" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${BRAND.sky}"/><stop offset="0.42" stop-color="#4f93ff"/><stop offset="1" stop-color="${BRAND.blueDeep}"/>
  </linearGradient>
  <mask id="rxm"><rect width="48" height="48" fill="white"/><path d="${MARK_STAR}" fill="black"/></mask>
</defs>
<clipPath id="rxc"><path d="${MARK_OUTER}"/></clipPath>
<g mask="url(#rxm)" clip-path="url(#rxc)">
  <path d="${MARK_OUTER}" fill="${fill}"/>
  ${mono ? "" : MARK_FOLDS.map((d, i) => `<path d="${d}" fill="${i % 2 ? "#ffffff" : "#06307f"}" opacity="${i % 2 ? 0.18 : 0.16}"/>`).join("")}
</g>
</svg>`;
}
