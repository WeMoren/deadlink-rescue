
const express = require("express");
const cors = require("cors");
const scanWebsite = require("./services/scanner");
const safeGet = require("./services/safeRequest");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DeadLink Rescue API is running!"
  });
});

app.post("/api/scan", async (req, res) => {
  const { url, pageLimit = 5 } = req.body;

  if (!url) {
    return res.status(400).json({
      success: false,
      message: "Website URL is required."
    });
  }

  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        success: false,
        message: "Only HTTP and HTTPS URLs are allowed."
      });
    }

    const requestedLimit = Number(pageLimit);
    const allowedPageLimit = Number.isInteger(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 20)
      : 5;

    await safeGet.validatePublicUrl(url);

    const results = await scanWebsite(url, allowedPageLimit);

    res.status(200).json({
      success: true,
      message: "Website scanned successfully!",
      results
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Could not scan website."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
