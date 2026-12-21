const test = require("node:test");
const assert = require("node:assert/strict");

let mockResponse;
let mockError;

const safeRequestPath = require.resolve("../services/safeRequest");

// Load the module before replacing its cached export.
require(safeRequestPath);

require.cache[safeRequestPath].exports = async () => {
  if (mockError) throw mockError;
  return mockResponse;
};

const checkLink = require("../services/linkChecker");

test("recognizes a successful link", async () => {
  mockResponse = { status: 200 };
  mockError = null;

  const result = await checkLink("https://example.com");

  assert.equal(result.status, 200);
  assert.equal(result.broken, false);
  assert.equal(result.suggestion, "The link appears to be working correctly.");
});

test("identifies a 404 link as broken", async () => {
  mockResponse = { status: 404 };
  mockError = null;

  const result = await checkLink("https://example.com/missing");

  assert.equal(result.status, 404);
  assert.equal(result.broken, true);
  assert.match(result.suggestion, /Check the URL/);
});

test("identifies a 410 link as broken", async () => {
  mockResponse = { status: 410 };
  mockError = null;

  const result = await checkLink("https://example.com/removed");

  assert.equal(result.broken, true);
  assert.match(result.suggestion, /replace it with the correct page/);
});

test("provides an access suggestion for 403 responses", async () => {
  mockResponse = { status: 403 };
  mockError = null;

  const result = await checkLink("https://example.com/restricted");

  assert.equal(result.broken, true);
  assert.match(result.suggestion, /access permissions/);
});

test("provides an authentication suggestion for 401 responses", async () => {
  mockResponse = { status: 401 };
  mockError = null;

  const result = await checkLink("https://example.com/private");

  assert.equal(result.broken, true);
  assert.match(result.suggestion, /authentication/);
});

test("identifies server errors", async () => {
  mockResponse = { status: 503 };
  mockError = null;

  const result = await checkLink("https://example.com");

  assert.equal(result.broken, true);
  assert.match(result.suggestion, /server may be experiencing problems/);
});

test("handles network errors", async () => {
  mockError = Object.assign(new Error("Connection refused"), {
    code: "ECONNREFUSED"
  });

  const result = await checkLink("https://unreachable.example");

  assert.equal(result.status, null);
  assert.equal(result.broken, true);
  assert.equal(result.error, "ECONNREFUSED");
  assert.match(result.suggestion, /network connection/);

  mockError = null;
});
