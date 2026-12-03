const fetchData = require("./fetch-data");
const saveData = require("./saveData");
const { fetchSnapshot, validateSnapshot } = require("./utils/production-snapshot");

module.exports = async (expected, options = {}) => {
  const refresh = options.refresh || fetchData;
  const loadSnapshot = options.loadSnapshot || fetchSnapshot;
  const save = options.save || saveData;
  const warn = options.warn || console.warn;
  let snapshot;
  try {
    const series = await refresh(expected);
    snapshot = validateSnapshot({ series, updated: Date.now() }, expected);
  } catch (error) {
    if (!["RATINGS_QUOTA", "RATINGS_RATE_LIMIT"].includes(error.code)) throw error;
    warn("Ratings refresh blocked: " + error.message + "; retrieving the last production snapshot");
    snapshot = validateSnapshot(await loadSnapshot(expected), expected);
    warn("Using production ratings last refreshed " + new Date(snapshot.updated).toISOString());
  }
  save(snapshot.series, snapshot.updated);
};
