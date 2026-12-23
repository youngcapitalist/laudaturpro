import { PROFESSOR_GROUPS } from "../lib/professors";

const BASE = "https://laudaturpro.fi";

export default function sitemap() {
  const now = new Date();
  const aineet = PROFESSOR_GROUPS.flatMap((g) => g.professors.map((p) => p.id));
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/aloita`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/tilaa`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...aineet.map((id) => ({ url: `${BASE}/aine/${id}`, lastModified: now, changeFrequency: "monthly", priority: 0.8 })),
  ];
}
