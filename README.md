# My 2026 Archive

**Live site:** https://midnghtsapphire.github.io/2026-archive/

A personal archive of my 2026 building year, made from my GitHub activity, told as a cinematic, scroll-driven year in review. It shows:

- a contribution timeline for every day of 2026, with the daily counts also as tables
- month-by-month bars for all contributions and for commits to public repositories
- the languages I used most, by main language of each public repository
- my top public projects, and a list of every public project I started in 2026
- milestones from the year

The collage edition adds a movie of my 2026 at the top of the page, narrated in my own voice with captions, and a full-width collage of every public repository I created or worked on in 2026, with screenshots of my live sites, the year's numbers, the contribution calendar and the milestones. Each project tile opens that project. The cinematic edition adds a full-screen opening title sequence where "2026" builds in and the headline stats count up, four pinned season chapters (Winter, Spring, Summer, Autumn) with parallax background words, a contribution heatmap that fills in day by day as you scroll, month bars that grow in, language bubbles in orbit, project cards that tilt toward the pointer, soft gradient-mesh and particle motion in the hero, and a closing "2027" shot.

![Collage of my 2026 GitHub year: public repository cards, live site screenshots, totals, the contribution calendar, month bars, languages and milestones](docs/assets/collage-2026.png)

This is my entry for the [DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

## Movie and collage

- The movie (`docs/assets/2026-archive-movie.mp4`) is 1920x1080, about 65 seconds, with burned-in captions and a captions track (`docs/assets/captions.vtt`). It does not autoplay.
- The collage layout is in `docs/data/collage.json`, and `docs/collage.js` builds it. Without JavaScript, the collage image is shown instead.
- The collage and the movie use only public repositories. Private work is counted only in the totals.

## How it works

1. `scripts/build_snapshot.py` reads my 2026 contribution calendar and my public repository details with the [GitHub CLI](https://cli.github.com/).
2. It writes one static file, `docs/data/archive.json`.
3. `docs/index.html`, `docs/styles.css` and `docs/app.js` draw the page from that file. The site needs no login, no token and no server code.

To rebuild the snapshot:

```bash
gh auth login
python3 scripts/build_snapshot.py --year 2026
```

To preview locally:

```bash
cd docs && python3 -m http.server 8000
```

## Privacy

Only public repositories are named. Work in private repositories is included only as part of the total counts. No private repository names, issue or pull request titles, commit messages, emails or personal details are included.

## Accessibility

- Light background with dark text. Every text color pair was checked to meet WCAG AAA contrast (7:1 or better).
- Full keyboard navigation, a "Skip to main content" link, and a clear focus outline.
- Charts never rely on color alone: bars have numbers next to them, and the calendar has a table of daily counts.
- Plain system fonts and a simple layout.
- Motion: if your device asks for reduced motion (`prefers-reduced-motion: reduce`), every animation, pin and parallax effect is turned off and the whole archive is shown still, with every number in its final state. If JavaScript or the animation library fails to load, the page also stays still and complete.
- Pinned chapters keep their text fully visible while pinned.
- Works on phones; wide tables and the calendar scroll inside their own boxes.

## How AI helped

I build with AI coding assistants, and they helped write the snapshot script, the page and the text. I chose what belongs in the archive and checked the numbers against GitHub. The page itself runs no AI; it only reads the saved snapshot.

## Credits

- [GSAP](https://gsap.com) 3.13.0 and its ScrollTrigger plugin, used for the scroll-driven animation. Both are free under the [GSAP Standard License](https://gsap.com/standard-license) and are included in `docs/vendor/`. The gradient mesh, particles and orbit use plain CSS and canvas.
- Otherwise plain HTML, CSS and JavaScript, with system fonts and no trackers.
- Narration: my own voice, made with my HeyGen voice clone. Music: generated for this movie.
- Data from GitHub (contribution calendar and public repository metadata).
- The snapshot script uses the [GitHub CLI](https://github.com/cli/cli) (MIT license) and the Python standard library.

## License

[MIT](LICENSE) © 2026 Audrey Evans

