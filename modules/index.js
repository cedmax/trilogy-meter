const refresh = require("./refresh");
const seriesData = require("./data/trilogies.json").series;

refresh(seriesData).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
