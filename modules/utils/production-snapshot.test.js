const assert = require("assert");
const { parseSnapshot, fetchSnapshot } = require("./production-snapshot");
const refresh = require("../refresh");
const expected = [{ title: "Example", movies: ["tt1", "tt2", "tt3"] }];
const score = { imdb: "7.0", tmdb: 7 };
const snapshot = { updated: 1700000000000, series: [{
  title: "Example",
  movies: expected[0].movies.map(imdb => ({
    imdb, title: "Movie & < Sequel </script>", year: 2000, poster: "https://example.test/poster.jpg",
    rating: { imdb: 7, tmdb: null }, votes: { imdb: 10, tmdb: null },
  })),
  average: score, delta: score, trilogyAverage: score, trilogyDelta: score,
}] };
const html = '<script type="application/json" id="movies">' + JSON.stringify(snapshot).replace(/</g, "\\u003c") + '</script>';

(async () => {
  assert.deepStrictEqual(parseSnapshot(html, expected), snapshot);
  assert.throws(() => parseSnapshot("<html></html>", expected), /node missing/);
  assert.throws(() => parseSnapshot('<script type="application/json" id="movies">{</script>', expected), /malformed/);
  assert.throws(() => parseSnapshot(html, [{ title: "Example", movies: ["tt1", "tt2", "tt4"] }]), /tt4/);
  assert.throws(() => parseSnapshot(html + html, expected), /duplicated/);
  const fetched = await fetchSnapshot(expected, async (url, options) => {
    assert.strictEqual(url, "https://trilogies-meter.netlify.app/index.html");
    assert.strictEqual(options.timeout, 15000);
    return { data: html };
  });
  assert.deepStrictEqual(fetched, snapshot);
  let saved;
  let loads = 0;
  const options = {
    refresh: async () => { throw Object.assign(new Error("OMDb quota exhausted"), { code: "RATINGS_QUOTA" }); },
    loadSnapshot: async () => { loads++; return snapshot; },
    save: (series, updated) => { saved = { series, updated }; },
    warn: () => {},
  };
  await refresh(expected, options);
  assert.deepStrictEqual(saved, snapshot);
  assert.strictEqual(loads, 1);
  saved = undefined;
  await assert.rejects(refresh(expected, {
    ...options, refresh: async () => { throw new Error("HTTP 401"); },
  }), /HTTP 401/);
  assert.strictEqual(loads, 1);
  assert.strictEqual(saved, undefined);
  await assert.rejects(refresh(expected, {
    ...options, loadSnapshot: async () => ({ ...snapshot, series: [] }),
  }), /incomplete/);
  assert.strictEqual(saved, undefined);
  await refresh(expected, { ...options, refresh: async () => snapshot.series });
  assert(saved.updated > snapshot.updated);
  assert.strictEqual(loads, 1);
  console.log("Production snapshot tests passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
