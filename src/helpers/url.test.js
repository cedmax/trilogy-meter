import { buildStateUrl } from "./url";

test("keeps the mount and preserves existing query state", () => {
  const url = new URL(buildStateUrl(new URL("https://bearded.net/trilogies/?filter=Star%20Wars&source=tmdb"), { sorting: "rating", disableAnim: true }));
  expect(url.pathname).toBe("/trilogies/");
  expect(url.searchParams.get("filter")).toBe("Star Wars");
  expect(url.searchParams.get("source")).toBe("tmdb");
  expect(url.searchParams.get("sorting")).toBe("rating");
  expect(url.searchParams.has("disableAnim")).toBe(false);
});

test("supports the original standalone URL and clearing filters", () => {
  const url = new URL(buildStateUrl(new URL("https://trilogies.dsgn.it/?filter=Batman&show=all"), { filter: undefined }));
  expect(url.pathname).toBe("/");
  expect(url.searchParams.has("filter")).toBe(false);
  expect(url.searchParams.get("show")).toBe("all");
});

test("normalises slashless and index.html mount URLs", () => {
  for (const path of ["/trilogies", "/trilogies/index.html"]) {
    expect(new URL(buildStateUrl(new URL("https://bearded.net" + path + "#note"), { decade: "90" })).pathname).toBe("/trilogies/");
    expect(new URL(buildStateUrl(new URL("https://bearded.net" + path + "#note"), { decade: "90" })).hash).toBe("#note");
  }
});
