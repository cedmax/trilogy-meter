(async () => {
  const seriesData = require("./data/trilogies.json").series;
  const series = await require("./fetch-data")(seriesData);
  if (series.length !== seriesData.length) {
    throw new Error("Ratings refresh returned an incomplete series list");
  }
  require("./saveData")(series);
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
