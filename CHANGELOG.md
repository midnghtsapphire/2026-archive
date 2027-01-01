# Changelog

All notable changes to this project are recorded here.

## [0.4.0] - 2026-12-31

### Added
- `docs/assets/2026-archive-movie-v3.mp4`, a punchier cut of the 2026 movie. Audrey Evans appears on camera through her own HeyGen digital twin avatar, full-frame for the intro and the ending and in a rounded picture-in-picture frame during the collage. It adds bold high-contrast titles and a light music bed with impact hits at the section changes, and keeps the narration in her voice from the previous movie. The closing card shows "Thanks for watching" and holds before the fade. The file is under 25 MB. The earlier movie is unchanged.

## [0.3.0] - 2026-12-30

### Added
- A movie of my 2026 at the top of the page: 1920x1080, about 65 seconds, narrated in my own voice, with burned-in captions, a captions track, a poster frame and play controls. It does not autoplay. The closing 2027 card stays on screen for about 3.8 seconds after it finishes appearing, while the music fades out.
- A full-width collage right after the movie: every public repository I created or worked on in 2026, screenshots of my live sites, stat tiles, the contribution calendar, month bars, languages and milestones. Tiles fly in with a stagger and drift slowly; project tiles open the repository or live site. A list of the projects in the collage is available below it.
- `docs/collage.js`, `docs/data/collage.json`, collage tile images, `docs/assets/collage-2026.png`, `docs/assets/collage-2026.webp`, `docs/assets/movie-poster.jpg` and `docs/assets/captions.vtt`.
- Movie and Collage links in the chapter navigation.

### Changed
- The repository screenshot is now the 2026 collage.
- With reduced motion, the collage is shown still.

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

## 2026-12-31 (2026 movie v4)

- Added docs/assets/2026-archive-movie-v4.mp4. It keeps the v3 narration, music and timing, and shows Audrey Evans on camera with her original HeyGen look "Audrey with pastel hair podcasting", full-frame for the intro and the ending and in a picture-in-picture frame during the collage. The ending card "2027 / The next chapter" with "Thanks for watching" stays fully visible for several seconds after the last spoken line, then fades. Earlier movies are unchanged.

## 2026-12-31 (2026 movie v5)

- Added docs/assets/2026-archive-movie-v5.mp4. It shows Audrey Evans on camera with her HeyGen look "Audrey podcasting - slim, healthy teeth", full-frame for the intro and the ending and in a picture-in-picture frame during the collage. The narration stays in her voice clone. Section joins are tightened to short gaps with 40 ms audio crossfades and short visual dissolves, and the visuals follow the shorter timing. The ending card "2027 / The next chapter" with "Thanks for watching" stays fully visible for several seconds after the last spoken line, then fades. Earlier movies are unchanged.
