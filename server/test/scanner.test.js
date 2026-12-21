const test = require("node:test");
const assert = require("node:assert/strict");

let mockPages = {};
let checkedLinks = [];

const safeRequestPath = require.resolve("../services/safeRequest");
const linkCheckerPath = require.resolve("../services/linkChecker");

// Load both modules before replacing their exports.
require(safeRequestPath);
require(linkCheckerPath);

// Mock website requests so tests never make real network calls.
require.cache[safeRequestPath].exports = async (url) => {
  if (!mockPages[url]) {
    throw new Error("Page not found");
  }

  return { data: mockPages[url] };
};

// Mock link checking.
require.cache[linkCheckerPath].exports = async (url) => {
  checkedLinks.push(url);

  const broken = url.includes("/missing");

  return {
    url,
    status: broken ? 404 : 200,
    broken,
    suggestion: broken
      ? "Check the URL or replace it."
      : "The link appears to be working correctly."
  };
};

const scanWebsite = require("../services/scanner");

test("crawls internal pages and discovers links", async () => {
  mockPages = {
    "https://example.com/": `
      <a href="/about">About</a>
      <a href="https://external.com">External</a>
    `,
    "https://example.com/about": `
      <a href="/contact">Contact</a>
    `
  };

  checkedLinks = [];

  const result = await scanWebsite("https://example.com");

  assert.equal(result.pagesScanned, 2);
  assert.equal(result.totalLinks, 3);
  assert.equal(result.checkedLinks, 3);
  assert.equal(result.website, "https://example.com");
});

test("does not crawl external pages", async () => {
  mockPages = {
    "https://example.com/": `
      <a href="https://external.com/page">External</a>
    `
  };

  checkedLinks = [];

  const result = await scanWebsite("https://example.com");

  assert.equal(result.pagesScanned, 1);
  assert.ok(checkedLinks.includes("https://external.com/page"));
});

test("respects the page limit", async () => {
  mockPages = {
    "https://example.com/": `
      <a href="/page1">Page 1</a>
      <a href="/page2">Page 2</a>
      <a href="/page3">Page 3</a>
    `,
    "https://example.com/page1": "<p>Page 1</p>",
    "https://example.com/page2": "<p>Page 2</p>",
    "https://example.com/page3": "<p>Page 3</p>"
  };

  checkedLinks = [];

  const result = await scanWebsite("https://example.com", 2);

  assert.equal(result.pagesScanned, 2);
  assert.equal(result.pageLimit, 2);
});

test("removes duplicate links and ignores URL fragments", async () => {
  mockPages = {
    "https://example.com/": `
      <a href="/about">About</a>
      <a href="/about">About again</a>
      <a href="/about#team">About team</a>
    `,
    "https://example.com/about": "<p>About</p>"
  };

  checkedLinks = [];

  const result = await scanWebsite("https://example.com");

  assert.equal(result.totalLinks, 1);
});

test("reports broken links and their affected pages", async () => {
  mockPages = {
    "https://example.com/": `
      <a href="/missing">Missing page</a>
      <a href="/about">About</a>
    `,
    "https://example.com/about": `
      <a href="/missing">Missing page again</a>
    `
  };

  checkedLinks = [];

  const result = await scanWebsite("https://example.com");

  assert.equal(result.brokenCount, 1);

  const brokenLink = result.brokenLinks[0];

  assert.equal(brokenLink.url, "https://example.com/missing");
  assert.equal(brokenLink.status, 404);
  assert.equal(brokenLink.affectedPages.length, 2);
  assert.ok(
    brokenLink.affectedPages.includes("https://example.com/")
  );
  assert.ok(
    brokenLink.affectedPages.includes("https://example.com/about")
  );
});