# Changelog

All notable changes to this project are recorded here.

## [0.2.0] - 2026-12-30

### Changed
- Redesigned the site as a cinematic, scroll-driven year in review: opening title sequence with count-up stats, four pinned season chapters with parallax, a scroll-filled contribution heatmap with a day readout, growing month bars, orbiting language bubbles, tilting project cards, gradient-mesh and particle hero motion, and a closing 2027 shot.
- Kept the light, high-contrast theme, the data tables (collapsed), keyboard access and the same data snapshot.
- Added a reduced-motion mode that shows everything still and complete, and a scroll progress bar.

### Added
- `docs/vendor/gsap.min.js` and `docs/vendor/ScrollTrigger.min.js` (GSAP 3.13.0).
- Credits for GSAP in the README and on the site.

## [0.1.0] - 2026-12-30

### Added
- Static 2026 archive site in `docs/`: overview stats, contribution timeline with daily tables, month-by-month chart and table, languages, top public projects, full list of public projects started in 2026, milestones, and notes on data, privacy, AI help and credits.
- `scripts/build_snapshot.py`, which builds `docs/data/archive.json` from 2026 GitHub activity using only public repository names and aggregate counts.
- README, MIT license, ledger, Library folder and site screenshot.
