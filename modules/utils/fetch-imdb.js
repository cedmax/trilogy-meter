const { request, error } = require("./request");
const { decimalRounding } = require("./math");

module.exports = async ({ imdb }) => {
  return request("OMDb", imdb, "https://www.omdbapi.com/", {
    apikey: process.env.IMDB,
    i: imdb,
  }, data => {
    if (!data || data.Response !== "True") {
      const reason = String(data && data.Error || "");
      if (/limit|quota/i.test(reason)) throw error("request quota exhausted", false, "RATINGS_QUOTA");
      if (/key|unauthoriz/i.test(reason)) throw error("API key rejected");
      if (/not found/i.test(reason)) throw error("movie not found");
      throw error("API returned an unsuccessful response");
    }
    if (typeof data.Title !== "string" || typeof data.Year !== "string" ||
        typeof data.Poster !== "string" || typeof data.imdbVotes !== "string") {
      throw error("incomplete movie response");
    }
    const rating = decimalRounding(parseFloat(data.imdbRating));
    const votes = parseInt(data.imdbVotes.replace(/,/g, ""), 10);
    return {
      title: data.Title,
      year: parseInt(data.Year, 10),
      poster: data.Poster.replace(
        "https://m.media-amazon.com/images/",
        "https://ik.imagekit.io/moviesposters/tr:w-300/"
      ),
      votes: isNaN(votes) ? null : votes,
      rating: isNaN(rating) ? null : rating,
    };
  });
};
