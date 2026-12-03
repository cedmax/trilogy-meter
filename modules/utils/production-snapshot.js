const axios = require("axios");
const cheerio = require("cheerio");

const productionUrl = "https://trilogies-meter.netlify.app/index.html";
const providers = ["imdb", "tmdb"];
const aggregates = ["average", "delta", "trilogyAverage", "trilogyDelta"];
const validNumber = value => typeof value === "number" && Number.isFinite(value);
const validRating = value => value === null || (validNumber(value) && value >= 0 && value <= 10);
const validVotes = value => value === null || (Number.isInteger(value) && value >= 0);
const validAggregate = value => (typeof value === "number" || (typeof value === "string" && value.trim() !== "")) &&
  Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 10;

function validateSnapshot(snapshot, expected) {
  if (!snapshot || !Number.isSafeInteger(snapshot.updated) ||
      snapshot.updated <= 0 || snapshot.updated > Date.now() ||
      !Array.isArray(snapshot.series) || snapshot.series.length !== expected.length) {
    throw new Error("Production ratings snapshot is invalid or incomplete");
  }
  for (const [i, franchise] of expected.entries()) {
    const series = snapshot.series[i];
    if (!series || series.title !== franchise.title || !Array.isArray(series.movies) ||
        series.movies.length !== franchise.movies.length) {
      throw new Error("Production ratings snapshot does not match the current franchise list");
    }
    for (const [j, imdb] of franchise.movies.entries()) {
      const movie = series.movies[j];
      if (!movie || movie.imdb !== imdb || typeof movie.title !== "string" ||
          !Number.isInteger(movie.year) || typeof movie.poster !== "string" ||
          !providers.every(key => movie.rating && validRating(movie.rating[key]) &&
            movie.votes && validVotes(movie.votes[key]))) {
        throw new Error("Production ratings snapshot has missing or invalid data for " + imdb);
      }
    }
    if (!aggregates.every(field => providers.every(key => series[field] && validAggregate(series[field][key])))) {
      throw new Error("Production ratings snapshot has invalid aggregate ratings");
    }
  }
  return snapshot;
}

function parseSnapshot(html, expected) {
  const $ = cheerio.load(html);
  const node = $('script#movies[type="application/json"]');
  if (node.length !== 1) throw new Error("Production ratings JSON node missing or duplicated");
  let snapshot;
  try {
    // Cheerio's .text() getter excludes script contents. Read raw script HTML.
    snapshot = JSON.parse(node.html());
  } catch (_) {
    throw new Error("Production ratings JSON is malformed");
  }
  return validateSnapshot(snapshot, expected);
}

async function fetchSnapshot(expected, get = axios.get) {
  let response;
  try {
    response = await get(productionUrl, {
      timeout: 15000,
      responseType: "text",
      maxContentLength: 5 * 1024 * 1024,
      maxRedirects: 3,
      headers: { "Cache-Control": "no-cache" },
    });
  } catch (e) {
    throw new Error("Could not fetch production ratings snapshot" +
      (e.response ? ": HTTP " + e.response.status : ""));
  }
  return parseSnapshot(response.data, expected);
}

module.exports = { fetchSnapshot, parseSnapshot, validateSnapshot };
