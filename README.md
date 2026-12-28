# SkillCube

SkillCube is a bilingual, open-source hub for AI agent skills and creator workflows. Rotate a CSS cube to explore downloadable skills, reusable templates, provider pricing, a repository digest, practical playbooks, and a collaboration studio.

**Live demo** — [Deployment URL pending](https://example.com/skillcube)

## Architecture

```mermaid
flowchart TD
  A[Typed content] --> B[Vite + React 19 + TypeScript]
  C[Kit sources] --> D[Node + JSZip]
  D --> E[Public downloads]
  F[GitHub Actions] --> G[Python repository search]
  G --> H[Static digest JSON]
  H --> I[Static build]
  E --> I
  B --> I
  I --> J[Static CDN]
  J --> K[Browser]
```

The site renders locally with CSS 3D transforms and Tailwind CSS v4. It uses pointer events, time-based inertia, and reduced-motion preferences. Fonts and icons ship with the build. There is no application server, database, sign-in, analytics, checkout, or runtime model connection. The only dynamic data request is a same-origin read of the digest JSON when its panel opens. Hosting costs are limited to static delivery and any build automation you enable.

## Development

Use Node.js 22.12 or later and npm. From the directory containing package.json, run the following commands.

```sh
npm install
npm run dev
```

Use the local URL printed by Vite. Test a direct link such as `/?lang=en&face=skills` or `/?lang=zh&face=studio`. The six face IDs are `skills`, `kits`, `apis`, `digest`, `playbooks`, and `studio`. An explicit language overrides the saved browser preference. A fresh browser starts in English.

Drag to rotate, tap a visible face, or choose a pill. The arrow keys cycle through sections and Escape dismisses details. Reset view restores the initial angle. All six sections have equivalent keyboard buttons.

## Build and verify

```sh
npm run package-kits
npm run build
npm run preview
```

Packaging also runs automatically before development and production builds. The Node script checks all three required kit files and makes a ZIP with one root directory. The archive is copied from `public/downloads/` into `dist/downloads/`. To add another kit, add its directory to the packaging script and its metadata to the content module.

After building, run `python -B -m unittest discover -s tests` with Python 3.10+ for offline archive and digest checks. The tests use simulated API responses and never modify the shipped snapshot.

For Cloudflare Pages or Vercel, use the project root, the build command `npm run build`, and the output directory `dist`. Serve at the origin root over HTTPS. Static uploads must include the contents of dist with index.html at the top level. Query-based routes require no rewrite rules. A local file URL cannot load the JSON reliably.

## Configuration and launch checklist

- Set `SITE_CONFIG.name` in `src/data/content.ts` to change the site name. This module also owns the localized UI, links, provider rates, and template copy.
- Replace the demo and proposed repository URLs before sharing the site. Set `repoReady` to true when the repository is available. Verify the contact mailbox and inquiry destination.
- English and Chinese render separate studio and template sections. The Chinese storefront, intake form, and contact image fields start empty and render labeled placeholders. Fill verified destinations and revise the availability note before launch. All shipped configuration is public. Never put private keys in the module.
- Provider actions use official price pages unless a language-specific referral URL is configured. Verify each destination and review regional terms before enabling it.
- The bundled digest contains **three illustrative records**. The timestamp and star counts are sample data. Refresh before launch.

## Daily automation

The workflow in `.github/workflows/daily-digest.yml` runs at 02:17 UTC and on manual dispatch. It needs repository contents write access and a branch that permits the workflow commit. It stages and commits only the digest when that file differs. Connect the static host to the branch and ensure automation commits trigger a rebuild, or redeploy the new snapshot manually.

Run `python scripts/fetch_github_digest.py` to refresh locally. It uses only the standard library and accepts an optional `GITHUB_TOKEN` environment variable. GitHub Actions provides its built-in token at runtime. Search covers public, active, non-fork repositories with at least 100 stars and pushes within 14 days. The script deduplicates results, selects up to six by stars, and generates English and Chinese summaries from topic metadata. Incomplete searches, empty results, and network errors leave the previous snapshot intact. An unchanged same-day result does not rewrite the file.

## License

SkillCube and its original kit are available under the [MIT License](LICENSE). Third-party software and fonts retain their own licenses. See [third-party notices](public/THIRD_PARTY_LICENSES.txt). Linked repositories and services have their own terms.
