const axios = require("axios");

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const error = (message, retryable = false, code) =>
  Object.assign(new Error(message), { retryable, code });

const retryAfter = value => {
  if (!value) return 0;
  const seconds = Number(value);
  return Number.isFinite(seconds)
    ? Math.max(0, seconds * 1000)
    : Math.max(0, Date.parse(value) - Date.now()) || 0;
};

// Never log Axios error objects, request URLs or response bodies: they may
// contain API credentials. Provider-specific validation supplies safe labels.
async function request(provider, imdb, url, params, validate, options = {}) {
  const get = options.get || axios.get;
  const wait = options.wait || sleep;
  const warn = options.warn || console.warn;
  for (let attempt = 1; attempt <= 4; attempt++) {
    let failure;
    let delay = 0;
    try {
      const { data } = await get(url, { params, timeout: 15000 });
      return validate(data);
    } catch (e) {
      if (typeof e.retryable === "boolean") {
        failure = e;
      } else if (e.response) {
        const status = e.response.status;
        const quota = provider === "OMDb" &&
          /limit|quota/i.test(String(e.response.data && e.response.data.Error || ""));
        const reason = quota ? "request quota exhausted" : "HTTP " + status;
        failure = error(reason, !quota && (status === 429 || status >= 500),
          quota ? "RATINGS_QUOTA" : status === 429 ? "RATINGS_RATE_LIMIT" : undefined);
        delay = retryAfter(e.response.headers && e.response.headers["retry-after"]);
      } else if (e.isAxiosError || e.code) {
        const code = ["ECONNABORTED", "ETIMEDOUT", "ECONNRESET", "EAI_AGAIN",
          "ENOTFOUND", "ECONNREFUSED", "ERR_NETWORK"].includes(e.code) ? e.code : "network error";
        failure = error(code, true);
      } else {
        failure = error("unexpected response or parsing error");
      }
      const message = provider + " " + imdb + ": " + failure.message;
      const pause = Math.max(delay, 2000 * Math.pow(2, attempt - 1));
      // Do not retry a long server-requested wait during this build.
      if (!failure.retryable || attempt === 4 || pause > 60000) {
        throw Object.assign(
          new Error(message + (pause > 60000 ? " (Retry-After exceeds 60s)" : "")),
          { code: failure.code }
        );
      }
      warn(message + " (attempt " + attempt + "/4; retrying in " + pause / 1000 + "s)");
      await wait(pause);
    }
  }
}

module.exports = { request, error };
