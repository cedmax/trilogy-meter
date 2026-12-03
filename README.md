# The Trilogy Meter

A small project to prove this image wrong

![The Trilogy Meter](./trilogymeter.jpg?raw=true)

## Deployment

The independent Netlify site is `https://trilogies-meter.netlify.app/`. Its public URL is `https://bearded.net/trilogy-meter/`, with Bearded proxying the page and assets. The build uses `/trilogy-meter` as its asset base. The published `public/_redirects` file contains the legacy hostname redirects and the origin's internal asset rewrites. Keep `trilogies.dsgn.it` assigned to the Netlify site with HTTPS active. Only the root URL of the Netlify origin redirects to the public homepage; leave `/index.html` and other origin paths available for the Bearded proxy and ratings fallback. Do not add a wildcard redirect for the Netlify origin.

GitHub Actions builds on pushes to `master`, manual runs from `master`, and Mondays at 00:00 UTC (the former Netlify schedule). PRs run tests and compile using the checked-in ratings snapshot, without API credentials or deployment. Production builds refresh ratings before compilation, ZIP the `build/` contents, upload them to the existing Netlify site through its deploy API, and wait for a ready deploy. There is no Netlify CLI or Netlify build.

### One-time migration

1. Set these repository Actions secrets (Settings → Secrets and variables → Actions):
   - `IMDB`: existing OMDb API key.
   - `TMDB`: existing TMDB API key.
   - `NETLIFY_AUTH_TOKEN`: Netlify personal access token with access to this site.
   - `NETLIFY_SITE_ID`: Netlify project/site ID for the existing deployment.
2. Stop Netlify's automatic builds (Project configuration → Build & deploy → Continuous deployment → Build settings → Stop builds). Do not delete the site or pause auto-publishing. The API deploy still works with builds stopped.
3. Merge this PR or run the workflow manually from `master`. Confirm the workflow succeeds, the new production deploy is published, and the mounted page, assets and old-domain query links work.
4. Remove the obsolete Netlify build hook after the successful cutover.

The weekly schedule now lives in GitHub Actions; the obsolete Netlify scheduled function has been removed. GitHub may disable scheduled workflows in public repositories after 60 days without repository activity; re-enable the workflow if needed. The old deployed site remains live if a build fails before upload. Keep API keys in Actions secrets, not source files.

Local development remains on Node 14 and Yarn Classic: `yarn install --frozen-lockfile`, `yarn start`. Use `yarn build` with `IMDB` and `TMDB` exported to refresh the data. To compile the checked-in snapshot without external API calls, use `yarn react-scripts build`.

If a ratings provider exhausts its quota or remains rate limited after retries, the production build retrieves the last published ratings JSON from the Netlify origin's `script#movies`. It checks the franchise and movie lists and required data, and preserves the original `updated` timestamp. Only the JSON is reused, never the old HTML or assets. Invalid credentials, unrelated failures, an unavailable production snapshot or a mismatch with the current dataset still fail the build, keeping the existing deployment intact. PR builds remain offline with respect to ratings providers.
