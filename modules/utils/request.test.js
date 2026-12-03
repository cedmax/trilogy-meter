const assert = require("assert");
const { request, error } = require("./request");

(async () => {
  let calls = 0;
  const waits = [];
  const opts = {
    get: async () => {
      calls++;
      if (calls === 1) throw { response: { status: 429, headers: { "retry-after": "3" } } };
      return { data: "ok" };
    },
    wait: async ms => waits.push(ms),
    warn: () => {},
  };
  assert.strictEqual(await request("TMDB", "tt1", "unused", {}, x => x, opts), "ok");
  assert.deepStrictEqual(waits, [3000]);

  calls = 0;
  await assert.rejects(request("OMDb", "tt1", "unused", {}, x => x, {
    ...opts, get: async () => {
      calls++;
      throw { response: { status: 401, data: { Error: "Invalid API key!" } } };
    },
  }), /OMDb tt1: HTTP 401/);
  assert.strictEqual(calls, 1);

  calls = 0;
  await assert.rejects(request("OMDb", "tt1", "unused", {}, () => {
    throw error("request quota exhausted", false, "RATINGS_QUOTA");
  }, { ...opts, get: async () => { calls++; return { data: {} }; } }), e => e.code === "RATINGS_QUOTA" && /quota exhausted/.test(e.message));
  assert.strictEqual(calls, 1);

  calls = 0;
  await assert.rejects(request("TMDB", "tt1", "unused", {}, x => x, {
    ...opts, get: async () => {
      calls++;
      throw { response: { status: 503 } };
    },
  }), /HTTP 503/);
  assert.strictEqual(calls, 4);
  console.log("Ratings request tests passed");
})().catch(e => { console.error(e); process.exitCode = 1; });
