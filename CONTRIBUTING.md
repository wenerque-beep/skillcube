# Contributing to SkillCube / 格物

Thank you for helping improve SkillCube (EN) and 格物 (ZH). Contributions happen through GitHub Issues and Pull Requests — no account server or separate portal is required.

## Ways to Contribute

1. **Submit a skill pack or workflow kit**
   - Open an issue using the [Submit Skill Pack](.github/ISSUE_TEMPLATE/submit-pack.yml) template, or open a PR that adds a new folder under `kits/<pack-id>/`.
2. **Update API entries or playbooks**
   - All localized text, API tracks, setup commands, and creator platform checklists live in `src/data/content.ts`.
3. **Improve UI, accessibility, or packaging scripts**
   - Keep zero-server static delivery (Vite + React + pure CSS 3D). Do not introduce Three.js, WebGL, analytics trackers, or hardcoded secrets.

## Required Files for a Skill Pack

Each directory under `kits/<pack-id>/` should include:

- `SKILL.md` — concise purpose, inputs, outputs, and workflow rules.
- `README_QUICKSTART.md` — clear installation and usage steps for local agents or web AI.
- Any clean-room templates, checklists, or sample files referenced by the pack.

When adding a new pack to the build:

1. Register it and its required files in `scripts/package-kits.mjs`.
2. Add its metadata to `packs.items` in `src/data/content.ts`.
3. Update `tests/test_v11.py` if the expected ZIP count changes.

## Dual-Brand & Compliance Rules

- **EN (`SkillCube`)**: Pure open-source AI tool product positioning. Do not include domestic marketplace links, QR codes, RMB pricing, or consulting/agency wording.
- **ZH (`格物`)**: Keep tone mature and practical. Only link to official or verified sources. Do **not** include proxy/VPN tutorials, shared-account tips, virtual card reseller links, or fabricated platform thresholds.
- **Originality**: Only submit content you wrote or have explicit permission to share under MIT or a compatible open-source license. Never commit API keys, cookies, or private transcripts.

## Local Verification

Run from the repository root before opening a PR:

```sh
npm run package-kits
npx tsc --noEmit
npm run build
python3 -B -m unittest discover -s tests -v
```

On Windows, if `python3` resolves to a Store alias, run your installed Python 3.10+ interpreter with `-B -m unittest discover -s tests -v`.
