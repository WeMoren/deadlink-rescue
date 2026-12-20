const express = require("express");
const path = require("path");

const app = express();

app.use(express.static(path.join(__dirname, "../test-site")));

app.listen(5501, () => {
  console.log("Test website running at http://127.0.0.1:5501");
});