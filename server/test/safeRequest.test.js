const test = require("node:test");
const assert = require("node:assert/strict");
const safeGet = require("../services/safeRequest");

const validatePublicUrl = safeGet.validatePublicUrl;

test("rejects localhost", async () => {
  await assert.rejects(
    validatePublicUrl("http://localhost"),
    /Private network addresses are not allowed/
  );
});

test("rejects private IPv4 addresses", async () => {
  const privateUrls = [
    "http://127.0.0.1",
    "http://10.0.0.1",
    "http://192.168.1.1"
  ];

  for (const url of privateUrls) {
    await assert.rejects(
      validatePublicUrl(url),
      /Private or reserved network addresses are not allowed/
    );
  }
});

test("rejects private IPv6 addresses", async () => {
  await assert.rejects(
    validatePublicUrl("http://[::1]"),
    /Private or reserved network addresses are not allowed/
  );
});

test("rejects unsupported protocols", async () => {
  await assert.rejects(
    validatePublicUrl("ftp://example.com"),
    /Only HTTP and HTTPS URLs are allowed/
  );
});

test("rejects URLs containing credentials", async () => {
  await assert.rejects(
    validatePublicUrl("https://user:password@example.com"),
    /URLs containing credentials are not allowed/
  );
});

test("accepts a valid public IP address", async () => {
  await assert.doesNotReject(
    validatePublicUrl("https://8.8.8.8")
  );
});

test("rejects malformed URLs", async () => {
  await assert.rejects(
    validatePublicUrl("not-a-valid-url"),
    TypeError
  );
});
