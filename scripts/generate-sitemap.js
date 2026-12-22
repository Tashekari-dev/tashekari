import { createClient } from "@supabase/supabase-js";
import { writeFileSync } from "node:fs";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Supabase environment variables are missing.");
}

const supabase = createClient(supabaseUrl, supabaseKey);

const BASE_URL = "https://tashekari.in";

async function generateSitemap() {
  console.log("Fetching products for sitemap...");

  const { data: products, error } = await supabase
    .from("products")
    .select("id")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Could not fetch products: ${error.message}`);
  }

  const productList = products || [];

  const staticUrls = [
    { path: "/", priority: "1.0" },
    { path: "/shop", priority: "0.9" },
    { path: "/about", priority: "0.8" },
    { path: "/contact", priority: "0.8" },
  ];

  const staticEntries = staticUrls.map(
    ({ path, priority }) => `
  <url>
    <loc>${BASE_URL}${path}</loc>
    <priority>${priority}</priority>
  </url>`
  );

  const productEntries = productList.map((product) => `
  <url>
    <loc>${BASE_URL}/product/${encodeURIComponent(product.id)}</loc>
    <priority>0.7</priority>
  </url>`);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticEntries, ...productEntries].join("")}
</urlset>`;

  writeFileSync("public/sitemap.xml", sitemap, "utf8");
  
  console.log(
    `Sitemap generated with ${staticUrls.length} pages and ${productList.length} products.`
  );
}

generateSitemap().catch((error) => {
  console.error("Sitemap generation failed:", error);
  process.exit(1);
});