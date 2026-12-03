const fs = require("fs");
const cheerio = require("cheerio");

module.exports = (series, updated = Date.now()) => {
  // Escape '<' so text in movie titles cannot terminate the JSON script.
  const jsonData = JSON.stringify({ series, updated }).replace(/</g, "\\u003c");
  const $ = cheerio.load(fs.readFileSync(`./public/index.html`));

  $("#movies").text(jsonData);
  fs.writeFileSync("./public/index.html", $.html(), "utf8");
};
