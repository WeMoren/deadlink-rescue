
const axios = require("axios");
const dns = require("dns").promises;
const net = require("net");
const ipaddr = require("ipaddr.js");

async function getPublicAddresses(hostname) {
  const host = hostname.replace(/^\[|\]$/g, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    throw new Error("Private network addresses are not allowed.");
  }

  let addresses;

  if (net.isIP(host)) {
    addresses = [{ address: host, family: net.isIP(host) }];
  } else {
    addresses = await dns.lookup(host, {
      all: true,
      verbatim: true,
    });
  }

  if (!addresses.length) {
    throw new Error("Could not resolve website address.");
  }

  for (const item of addresses) {
    const address = ipaddr.process(item.address);

    if (address.range() !== "unicast") {
      throw new Error("Private or reserved network addresses are not allowed.");
    }
  }

  return addresses;
}

async function safeGet(inputUrl, options = {}) {
  let currentUrl = inputUrl;

  for (let redirects = 0; redirects <= 5; redirects++) {
    const parsedUrl = new URL(currentUrl);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Only HTTP and HTTPS URLs are allowed.");
    }

    if (parsedUrl.username || parsedUrl.password) {
      throw new Error("URLs containing credentials are not allowed.");
    }

    const addresses = await getPublicAddresses(parsedUrl.hostname);

    const pinnedLookup = (hostname, lookupOptions, callback) => {
      if (lookupOptions && lookupOptions.all) {
        return callback(null, addresses);
      }

      callback(null, addresses[0].address, addresses[0].family);
    };

    const response = await axios.get(currentUrl, {
      ...options,
      timeout: options.timeout || 10000,
      maxRedirects: 0,
      proxy: false,
      validateStatus: () => true,
      lookup: pinnedLookup,
      headers: {
        "User-Agent": "DeadLinkRescue/1.0",
        ...options.headers,
      },
    });

    if (
      response.status >= 300 &&
      response.status < 400 &&
      response.headers.location
    ) {
      if (redirects === 5) {
        throw new Error("Too many redirects.");
      }

      currentUrl = new URL(
        response.headers.location,
        currentUrl
      ).href;

      continue;
    }

    return response;
  }

  throw new Error("Too many redirects.");
}

async function validatePublicUrl(inputUrl) {
  const parsedUrl = new URL(inputUrl);

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed.");
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  await getPublicAddresses(parsedUrl.hostname);
}

safeGet.validatePublicUrl = validatePublicUrl;

module.exports = safeGet;
