const safeGet = require("./safeRequest");

function suggestFix(status, error) {
  if (status === 404 || status === 410) {
    return "Check the URL or replace it with the correct page.";
  }

  if (status === 403) {
    return "Check access permissions or contact the website owner.";
  }

  if (status === 401) {
    return "Check whether the destination requires authentication.";
  }

  if (status >= 500) {
    return "The destination server may be experiencing problems. Try again later.";
  }

  if (error) {
    return "Check the URL, network connection, and whether the destination is reachable.";
  }

  return "The link appears to be working correctly.";
}

async function checkLink(url) {
  try {
        const response = await safeGet(url, {
            timeout: 8000
    });

    const broken = response.status >= 400;

    return {
      url,
      status: response.status,
      broken,
      suggestion: suggestFix(response.status)
    };
  } catch (error) {
    return {
      url,
      status: null,
      broken: true,
      error: error.code || error.message,
      suggestion: suggestFix(null, error)
    };
  }
}

module.exports = checkLink;
