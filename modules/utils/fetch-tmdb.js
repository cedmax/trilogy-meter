const { request, error } = require("./request");
const { decimalRounding } = require("./math");

module.exports = async ({ imdb }) => {
  return request("TMDB", imdb, "https://api.themoviedb.org/3/find/" + imdb, {
    api_key: process.env.TMDB,
    language: "en-US",
    external_source: "imdb_id",
  }, data => {
    if (data && data.status_code === 25) throw error("rate limited", true, "RATINGS_RATE_LIMIT");
    if (!data || !Array.isArray(data.movie_results)) throw error("invalid API response");
    const result = data.movie_results[0] || {};
    const rating = decimalRounding(result.vote_average);
    const votes = result.vote_count;
    return {
      rating: isNaN(rating) ? null : rating,
      votes: isNaN(votes) ? null : votes,
    };
  });
};
