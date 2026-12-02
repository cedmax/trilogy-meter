# The Trilogy Meter

A small project to prove this image wrong

![The Trilogy Meter](./trilogymeter.jpg?raw=true)

## Deployment

The independent Netlify site is `https://trilogies-meter.netlify.app/`. The public URL is `https://bearded.net/trilogies/`, with Bearded proxying the page and its assets to the Netlify origin. The build uses `/trilogies` as its asset base; the origin's internal rewrites also serve those assets directly so the existing domain remains functional during migration.

Deploy this repository's mount support first, then deploy the Bearded proxy. Verify the mounted page, assets, filter/sort URLs, back/forward navigation and the old site before enabling the separate permanent redirects from `trilogies.dsgn.it`. Keep that hostname assigned to this Netlify site with HTTPS active. Netlify forwards query parameters automatically. Never redirect the `netlify.app` origin itself, since that is the proxy target.

The weekly ratings refresh is unchanged. Service worker registration is disabled to avoid caching the mounted app or interfering with sibling projects.
