/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam, Naver) that every URL
 * in the live sitemap changed, so new and updated pages are crawled quickly.
 *
 *   npm run seo:indexnow
 *
 * The key file lives at public/<key>.txt and must be deployed first.
 */
import { readdirSync } from "node:fs";

const host = "www.getresolvex.com";
const key = readdirSync("public")
  .find((file) => /^[0-9a-f]{32}\.txt$/.test(file))
  ?.replace(".txt", "");
if (!key) throw new Error("No IndexNow key file found in public/.");

async function main() {
  const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
  const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => match[1],
  );
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host,
      key,
      keyLocation: `https://${host}/${key}.txt`,
      urlList,
    }),
  });
  console.log(`Submitted ${urlList.length} URLs: HTTP ${response.status}`);
  if (response.status >= 400) process.exit(1);
}

main();
