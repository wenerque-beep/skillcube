# SkillCube / 格物

SkillCube (EN) / 格物 (ZH) is a dual-skin, zero-server open-source AI tool hub. Spin a pure CSS 3D cube to browse downloadable skill packs, reusable workflow kits, a 3-track API directory, a daily GitHub AI digest, copyable setup playbooks, and the open-source studio roadmap.

- **Repository** — [github.com/wenerque-beep/skillcube](https://github.com/wenerque-beep/skillcube)
- **Consolidation & V2.0 Roadmap** — [`docs/V2_CONSOLIDATION_AND_ROADMAP.md`](docs/V2_CONSOLIDATION_AND_ROADMAP.md)
- **EN edition (`SkillCube`)** — Dark optical glass (`data-skin="dark-glass"`), open-source AI tool product focus.
- **ZH edition (`格物`)** — Editorial daylight (`data-skin="daylight"`), domestic direct-connect APIs, Alipay-friendly entries, and creator platform checklists.

## Architecture

```mermaid
flowchart TD
  A[src/data/content.ts] --> B[Vite + React 19 + TypeScript]
  C[kits/*] --> D[Node + JSZip]
  D --> E[public/downloads/*.zip]
  F[GitHub Actions] --> G[scripts/fetch_github_digest.py]
  G --> H[daily-digest.json & capsule-pool.json]
  H --> I[Static dist/ build]
  E --> I
  B --> I
  I --> J[Cloudflare Pages / Static CDN]
```

Everything ships as static assets with pure CSS 3D transforms (`preserve-3d`, no Three.js or WebGL). There is no application server, database, sign-in, analytics tracker, or in-site checkout. The Daily 3-Pull Capsule (`Daily Draw` / `每日 3 抽`) persists state locally in `localStorage` and resets daily.

## Routes & Six Faces

| Route | Face | Purpose |
| --- | --- | --- |
| `/packs/` | Packs | Downloadable skill packs (`everyday-suite.zip`, `wechat-baijiahao-writer.zip`), roadmap cards, and evaluation slots |
| `/kits/` | Kits | Reusable workflow templates (EN) and original Pro kits + third-party external-link showcase (ZH) |
| `/apis/` | APIs | 3-track CSS 3D drum carousel (`Text & Coding`, `Image Gen`, `Video Gen`) |
| `/digest/` | Digest | Same-origin reader for `public/data/daily-digest.json` with GitHub links |
| `/playbooks/` | Playbooks | Copyable setup commands (WorkBuddy, Claude Code, Codex, OpenCode), workflow guides, and ZH creator platform checklists |
| `/studio/` | Studio | Sample wall, open-source collaboration and evaluation roadmap (EN), and transparent scope plaque (ZH) |

Query routes (`?lang=en|zh&face=<id>`) remain supported alongside static path routing via `public/_redirects` (`/* /index.html 200`).

## Packaged Skill Packs

- `public/downloads/everyday-suite.zip` (`v1.0.0`) — Clean-room drafting, office summary, document extraction, clear writing, and QA checklist modules.
- `public/downloads/wechat-baijiahao-writer.zip` (`v1.0.0`) — Chinese article drafting skill with headline options, image prompts, and mobile-ready HTML template.

## Development

Requires Node.js 22.12+ and npm.

```sh
npm install
npm run dev
```

## Build & Verify

```sh
npm run package-kits
npx tsc --noEmit
npm run build
python3 -B -m unittest discover -s tests -v
```

`npm run package-kits` runs automatically before `dev` and `build`, validating required files inside each `kits/*` directory and outputting reproducible archives to `public/downloads/`.

For Cloudflare Pages (or any static host), set the build command to `npm run build` and the output directory to `dist`. `public/_redirects` handles SPA route fallback automatically.

## Community & Configuration

- Submit new packs via [`.github/ISSUE_TEMPLATE/submit-pack.yml`](.github/ISSUE_TEMPLATE/submit-pack.yml) or a Pull Request — see [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Community comments use a **config-gated Giscus slot** (`SITE_CONFIG.giscus` in `src/data/content.ts`). It renders nothing until `enabled: true`, `repoId`, and `categoryId` are set.
- Edit `src/data/content.ts` to update localized copy, API referral URLs (`referralUrl`), Feishu form URL, QR image path, and creator platform links. Never store private keys in client-side code.

## Daily Automation

`.github/workflows/daily-digest.yml` runs daily at 02:17 UTC (and via manual dispatch) using `scripts/fetch_github_digest.py`. It refreshes `public/data/daily-digest.json` and `public/data/capsule-pool.json` using only the Python standard library and leaves the previous snapshot untouched on errors or empty results.

## License

SkillCube and its original skill packs are released under the [MIT License](LICENSE). Third-party fonts, icons, and linked services retain their own licenses — see [THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt).
