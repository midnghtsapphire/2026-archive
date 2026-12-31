# Ledger

Append-only record of changes to this repository.

## 2026-12-30 - Initial archive site

- Created the public repository `midnghtsapphire/2026-archive` for the DEV New Year Challenge prompt "Build Your 2026 Archive".
- Added `scripts/build_snapshot.py`. It reads the 2026 contribution calendar and public repository metadata for `midnghtsapphire` through the GitHub CLI and writes `docs/data/archive.json`.
- Data rules followed: only public repositories are named; private activity appears only in aggregate counts; no commit messages, issue or pull request titles, emails or personal details are collected.
- Snapshot summary at build time: 22,930 contributions, 306 of 365 active days, longest streak 75 days (June 12 to August 25), 221 public repositories started in 2026 (173 original, 48 forks), 1,943 commits to public repositories.
- Added the static site in `docs/` (HTML, CSS, JavaScript, no third-party code). Checked text contrast: all text pairs at 7:1 or better.
- Added README.md, LICENSE (MIT), CHANGELOG.md, LEDGER.md, Library/README.md, docs/.nojekyll and docs/assets/screenshot.png.
- GitHub Pages serves `docs/` on `main`.

## 2026-12-30 - Cinematic redesign

- Reason: feedback on the site asked for it to be cutting edge, full of movement, eye-catching and cinematic.
- Redesigned `docs/index.html`, `docs/styles.css` and `docs/app.js`. Same repository, same data snapshot (`docs/data/archive.json`, unchanged), same privacy rules: only public repositories are named and private work appears only in aggregate counts.
- Added: full-screen opening title sequence ("2026" builds in, headline stats count up), gradient-mesh and canvas particle motion in the hero, four pinned season chapters with parallax background words, a contribution heatmap that fills day by day while the section is pinned, month bars that grow in, language bubbles in orbit, project cards with hover tilt, milestone reveals, and a closing "2027" shot.
- Added GSAP 3.13.0 and ScrollTrigger in `docs/vendor/`, credited in README.md and in the site's Credits card.
- Accessibility checks: all visible text color pairs at 7:1 or better; `prefers-reduced-motion: reduce` turns off all motion and shows final values; skip link, focus outlines and keyboard navigation kept; data tables kept, collapsed; at 390 px and 320 px wide the page does not scroll sideways.
- Replaced `docs/assets/screenshot.png` with a screenshot of the new design.
