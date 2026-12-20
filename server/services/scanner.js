
const safeGet = require("./safeRequest");
const cheerio = require("cheerio");
const checkLink = require("./linkChecker");

async function scanWebsite(startUrl, pageLimit = 5) {
  const baseUrl = new URL(startUrl);
  const visitedPages = new Set();
  const successfulPages = new Set();
  const pagesToVisit = [baseUrl.href];
  const discoveredLinks = new Map();

  // Crawl pages within the same website
  while (pagesToVisit.length > 0 && visitedPages.size < pageLimit) {
    const currentPage = pagesToVisit.shift();

    if (visitedPages.has(currentPage)) continue;

    visitedPages.add(currentPage);

    try {
        const response = await safeGet(currentPage, {
            timeout: 10000
        });
        successfulPages.add(currentPage);

      const $ = cheerio.load(response.data);

      $("a[href]").each((index, element) => {
        const href = $(element).attr("href");

        try {
          const linkUrl = new URL(href, currentPage);

          if (!["http:", "https:"].includes(linkUrl.protocol)) return;

          linkUrl.hash = "";
          const absoluteUrl = linkUrl.href;

          // Record the page where this link was found
          if (!discoveredLinks.has(absoluteUrl)) {
            discoveredLinks.set(absoluteUrl, new Set());
          }

          discoveredLinks.get(absoluteUrl).add(currentPage);

          // Only crawl pages belonging to the original website
          if (
            linkUrl.origin === baseUrl.origin &&
            !visitedPages.has(absoluteUrl) &&
            !pagesToVisit.includes(absoluteUrl)
          ) {
            pagesToVisit.push(absoluteUrl);
          }
        } catch {
          // Ignore invalid URLs
        }
      });
    } catch (error) {
      console.log(`Could not crawl ${currentPage}: ${error.message}`);
    }
  }

  // Check all discovered links in batches of 10
  const links = [...discoveredLinks.keys()];
  const results = [];

  for (let i = 0; i < links.length; i += 10) {
    const batch = links.slice(i, i + 10);
    const checked = await Promise.all(batch.map(checkLink));

    results.push(...checked);
  }

  const brokenLinks = results
    .filter(link => link.broken)
    .map(link => ({
      ...link,
      affectedPages: [
        ...discoveredLinks.get(link.url)
      ]
    }));

  return {
    website: baseUrl.origin,
    pagesScanned: successfulPages.size,
    pageLimit,
    totalLinks: links.length,
    checkedLinks: results.length,
    brokenCount: brokenLinks.length,
    brokenLinks,
    links: results
  };
}

module.exports = scanWebsite;
