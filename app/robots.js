export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/kurssi/", "/profiili", "/kiitos", "/peruuta", "/kirjaudu", "/testi"],
    },
    sitemap: "https://laudaturpro.fi/sitemap.xml",
  };
}
