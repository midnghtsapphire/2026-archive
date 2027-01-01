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

## 2026-12-30 - Collage and movie

- Reason: feedback asked for a collage of everything from my GitHub year, and then for it to be a movie.
- Added a movie section at the top of the page, right after the opening title: `docs/assets/2026-archive-movie.mp4` (1920x1080, about 65 seconds, under 25 MB), with a poster frame, play controls, burned-in captions and an English captions track (`docs/assets/captions.vtt`). No autoplay.
- The movie: title card, the collage assembling tile by tile, camera pushes and pans across the collage, Winter, Spring, Summer and Fall chapters, stat counters, live site previews flying by, and a closing 2027 card.
- Narration is my own voice, made with my HeyGen voice clone. The music was generated for this movie.
- Added a full-width collage section after the movie, built from `docs/data/collage.json` by `docs/collage.js`: 221 public repository preview cards, 13 screenshots of my live sites, stat tiles, the contribution calendar, month bars, languages, milestones and small decorative tiles. Project tiles are links. Tiles fly in with a stagger, then drift slowly, with parallax on scroll. With reduced motion the collage is still. On small screens the collage scrolls sideways inside its own area, and the page itself does not.
- Privacy: only public repositories are shown or named. Private work appears only in the aggregate totals. No bot names.
- Replaced `docs/assets/screenshot.png` with the collage and added `docs/assets/collage-2026.png` (2400 px wide).
- Updated README credits.
- Ending hold: the last narration line, "The next chapter is 2027.", finishes at about 57 seconds. The 2027 end card then finishes appearing and stays on screen for about 3.8 seconds while the music fades out, and the movie ends at about 65 seconds.
- Narration check: the short script is 15 short lines, one idea per line. Each line in the movie was matched back to the HeyGen recording, and each line ends in silence before the next line starts.

## 2026-12-31 08:50 MT - 2026 movie v3 with presenter

- What: Added `docs/assets/2026-archive-movie-v3.mp4` (64.77 seconds, 1920x1080, 23,386,726 bytes, under 25 MB).
- Why: Audrey Evans asked for the contest videos to have more bang and to put her on camera, using her HeyGen avatar.
- How: Used one HeyGen avatar video of her digital twin, lip-synced to the movie narration, with an energetic gesture setting. Placed her full-frame beside a large title for the intro and the ending, and in a rounded picture-in-picture frame during the collage. Added a light music bed with impact hits at the section changes, and kept the previous narration and timing. The ending card reads "2027 / The next chapter" with "Thanks for watching" and holds before the fade. Compressed the finished cut so it stays under 25 MB. The earlier movie file is unchanged.
- Verified: Full decode succeeded. The audio waveform matches the previous movie (correlation about 0.995). The last narration line finishes near 57 seconds, and the picture stays up until the fade in the final second, so the ending holds for several seconds. Checked the intro and ending frames: titles and "Thanks for watching" are fully visible.
- Files: docs/assets/2026-archive-movie-v3.mp4, CHANGELOG.md, LEDGER.md.

## 2026-12-31 17:16 MT - 2026 movie v4

- What: Added docs/assets/2026-archive-movie-v4.mp4 (64.77 seconds, 1920x1080).
- Why: Audrey Evans chose her original HeyGen look "Audrey with pastel hair podcasting" as the presenter.
- How: Generated one HeyGen video of that original photo look, lip-synced to the movie narration audio in her voice clone. Rebuilt the v3 layout with that presenter and kept the v3 audio track unchanged.
- Verified: Full decode succeeded. The audio stream is identical to the v3 audio stream. Speech recognition matched the v3 narration, ending with "The next chapter is 2027" near 56.8 seconds. The ending card, including "Thanks for watching", stays visible until about 63.5 seconds, then fades.
- Files: docs/assets/2026-archive-movie-v4.mp4, CHANGELOG.md, LEDGER.md.

## 2026-12-31 20:20 MT - 2026 movie v5

- What: Added docs/assets/2026-archive-movie-v5.mp4 (37.88 seconds, 1920x1080).
- Why: Audrey Evans approved the HeyGen look "Audrey podcasting - slim, healthy teeth" for the contest videos.
- How: Generated one HeyGen video of that look on Avatar 6 Pro, lip-synced to the movie narration audio in her voice clone. Rebuilt the v4 layout with that presenter, then shortened each section join, with 40 ms audio crossfades and short dissolves. The visuals were cut on the same timeline.
- Verified: Full decode succeeded. Speech recognition matched the narration, ending with "The next chapter is 2027". The ending card, including "Thanks for watching", stays visible for more than 3 seconds before the fade.
- Files: docs/assets/2026-archive-movie-v5.mp4, CHANGELOG.md, LEDGER.md.
