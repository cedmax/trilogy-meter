import queryString from "query-string";

export const buildStateUrl = (location, newState) => {
  const url = new URL(location.href);
  const qsObj = { ...queryString.parse(url.search), ...newState };
  delete qsObj.disableAnim;
  url.pathname = url.pathname.replace(/\/index\.html$/, "/").replace(/\/?$/, "/");
  url.search = queryString.stringify(qsObj);
  return url.href;
};
