import type { MetadataRoute } from "next";
import { competitors } from "@/lib/compare";
import { features } from "@/lib/features";
import { roles } from "@/lib/roles";
import { tools } from "@/lib/tools";
import { dictationApps } from "@/lib/landing/apps";
import { guides } from "@/lib/landing/guides";
import { languages } from "@/lib/landing/languages";
import { siteUrl } from "@/lib/seo";

const lastModified = new Date("2026-12-02");
type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: [string, Freq, number][] = [
    ["", "weekly", 1],
    ["/pricing", "monthly", 0.9],
    ["/download", "monthly", 0.9],
    ["/features", "monthly", 0.85],
    ["/inbox-closer", "weekly", 0.9],
    ["/booked", "weekly", 0.85],
    ["/linked", "weekly", 0.85],
    ["/open-source", "monthly", 0.7],
    ...features.map((f): [string, Freq, number] => [`/features/${f.slug}`, "monthly", 0.85]),
    ["/compare", "monthly", 0.8],
    ...competitors.map((c): [string, Freq, number] => [`/compare/${c.slug}`, "monthly", 0.8]),
    ["/alternatives", "monthly", 0.8],
    ...competitors.map((c): [string, Freq, number] => [`/alternatives/${c.slug}`, "monthly", 0.8]),
    ...roles.map((r): [string, Freq, number] => [`/for/${r.slug}`, "monthly", 0.7]),
    ["/tools", "monthly", 0.8],
    ...tools.map((t): [string, Freq, number] => [`/tools/${t.slug}`, "monthly", 0.7]),
    ["/guides", "weekly", 0.8],
    ...guides.map((g): [string, Freq, number] => [`/guides/${g.slug}`, "monthly", 0.75]),
    ["/dictation", "monthly", 0.75],
    ...dictationApps.map((a): [string, Freq, number] => [`/dictation/${a.slug}`, "monthly", 0.65]),
    ...languages.map((l): [string, Freq, number] => [`/languages/${l.slug}`, "monthly", 0.6]),
    ["/integrations", "monthly", 0.7],
    ["/security", "monthly", 0.6],
    ["/about", "yearly", 0.4],
    ["/privacy", "yearly", 0.3],
    ["/terms", "yearly", 0.3],
    ["/refund-policy", "yearly", 0.2],
    ["/cookie-policy", "yearly", 0.2],
    ["/acceptable-use", "yearly", 0.2],
  ];
  return routes.map(([path, changeFrequency, priority]) => ({ url: `${siteUrl}${path}`, lastModified, changeFrequency, priority }));
}
