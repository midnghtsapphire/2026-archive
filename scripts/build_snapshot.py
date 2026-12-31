#!/usr/bin/env python3
"""Build the static data snapshot for the 2026 Archive site.

Reads Audrey Evans's (GitHub: midnghtsapphire) 2026 GitHub activity through the
GitHub CLI (`gh`) and writes docs/data/archive.json.

Privacy rules built into this script:
  * Only PUBLIC repositories are named. Private repositories are never listed.
  * Private activity appears only as aggregate counts (the contribution
    calendar counts it, but never names it).
  * No commit messages, issue or pull request titles, emails or profile
    contact details are collected.

The site itself only reads the committed JSON file, so it needs no token.

Usage:  python3 scripts/build_snapshot.py [--year 2026]
Needs:  python3 and an authenticated `gh` CLI.
"""
import argparse
import calendar as cal
import datetime as dt
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

USER = "midnghtsapphire"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "data" / "archive.json"

MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]

# Short, plain descriptions written for this archive (public projects only).
FEATURED_NOTES = {
    "reese-reviews": "Reese Reviews Everything: a place for reviews, published after they are checked.",
    "neurooz": "Neurooz: an AI productivity and money helper designed for ADHD brains.",
    "mindmappr": "MindMappr: a mind-mapping app that turns ideas into maps.",
    "rvvel": "Rvvel master platform: the hub for a set of AI-powered apps.",
    "oath-gate-connect": "Oath Gate Connect: accounts and sign-in for the wedding and ceremony tools.",
    "nomad-navigator": "Nomad Navigator: a planning app for people who live and work on the road.",
    "neighborly-services": "Neighborly Services: a marketplace for local help between neighbors.",
    "Meetaudreyevans": "Life Hub: the personal home base site.",
    "github-free-toolkit": "GitHub Free Toolkit: small, free, open GitHub tools that each solve one real problem.",
    "Sakura_Property_Scout": "Sakura Property Scout: finds property deals such as mobile homes and land.",
    "linear-a-open-data": "Linear A Open Data: open results from the Linear A script research.",
    "AtomicCypher": "Computational epigraphy: tools that test ideas about undeciphered scripts.",
    "see-for-me": "See For Me: a reading assistant for people with low vision.",
    "one-thing-now": "One Thing Now: a calm brain-dump planner that shows one small step at a time.",
    "clearline-intake": "ClearLine: an accessible voice intake assistant.",
    "notes-desk": "Notes Desk: a website where a browser assistant answers from your notes.",
    "vesuvius-3d-ink": "3D ink detection for the Vesuvius Challenge, reading scrolls without opening them.",
    "kdp-agent-fleet": "A publishing automation setup for books.",
    "revvel-metal-findings": "Research notes on near-metal architecture and deterministic AI.",
    "revvel-hail": "Project home for governance docs and the Strata / Global Mapping build.",
    "XHUMANITY": "An early project about cutting carbon, kept going into 2026.",
    "ocean2-v2-research": "Ocean research notes and experiments.",
    "revvel-music-studio": "Revvel Music Studio: music production and distribution tools.",
    "the-alt-text": "Alt text generator to help make images accessible.",
    "premolt": "Premolt: a security sandbox and identity checks for AI agents.",
}

EMAIL_RE = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")


def gh(*args):
    res = subprocess.run(["gh", *args], capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def graphql(query):
    return gh("api", "graphql", "-f", "query=" + query)["data"]["user"]


def clean(text):
    text = (text or "").replace("\n", " ").strip()
    return EMAIL_RE.sub("", text)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--year", type=int, default=2026)
    year = ap.parse_args().year
    start, end = f"{year}-01-01T00:00:00Z", f"{year}-12-31T23:59:59Z"

    # 1. Contribution calendar and totals (aggregate counts only).
    c = graphql(
        '{ user(login: "%s") { contributionsCollection(from: "%s", to: "%s") {'
        " totalCommitContributions totalIssueContributions totalPullRequestContributions"
        " totalPullRequestReviewContributions totalRepositoryContributions restrictedContributionsCount"
        " contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }"
        " } } }" % (USER, start, end)
    )["contributionsCollection"]
    days = [d for w in c["contributionCalendar"]["weeks"] for d in w["contributionDays"]
            if d["date"].startswith(str(year))]

    # 2. Public repositories owned by the account.
    repos = gh("repo", "list", USER, "--limit", "1000", "--json",
               "name,visibility,createdAt,pushedAt,description,primaryLanguage,stargazerCount,"
               "forkCount,isFork,isArchived,homepageUrl,languages,url")
    public = [r for r in repos if r["visibility"] == "PUBLIC"]
    public_names = {r["name"] for r in public}
    originals = [r for r in public if not r["isFork"]]

    # 3. Commits per public repository, per month (private repos are dropped).
    commits_by_repo = Counter()
    months = []
    for m in range(1, 13):
        last = cal.monthrange(year, m)[1]
        mc = graphql(
            '{ user(login: "%s") { contributionsCollection(from: "%d-%02d-01T00:00:00Z", to: "%d-%02d-%02dT23:59:59Z") {'
            " totalCommitContributions"
            " commitContributionsByRepository(maxRepositories: 100) { repository { name nameWithOwner isPrivate }"
            " contributions { totalCount } } } } }" % (USER, year, m, year, m, last)
        )["contributionsCollection"]
        pub_commits = 0
        active = set()
        for item in mc["commitContributionsByRepository"]:
            rp = item["repository"]
            if rp["isPrivate"] or not rp["nameWithOwner"].startswith(USER + "/"):
                continue
            if rp["name"] not in public_names:
                continue
            pub_commits += item["contributions"]["totalCount"]
            active.add(rp["name"])
            commits_by_repo[rp["name"]] += item["contributions"]["totalCount"]
        mdays = [d for d in days if d["date"][5:7] == f"{m:02d}"]
        created = [r for r in public if r["createdAt"][:7] == f"{year}-{m:02d}"]
        months.append({
            "month": f"{year}-{m:02d}",
            "name": MONTHS[m - 1],
            "contributions": sum(d["contributionCount"] for d in mdays),
            "publicCommits": pub_commits,
            "publicReposCreated": len(created),
            "publicReposCreatedOriginal": sum(1 for r in created if not r["isFork"]),
            "activePublicRepos": len(active),
            "activeDays": sum(1 for d in mdays if d["contributionCount"] > 0),
        })

    # 4. Languages: bytes across original public repos, and primary-language counts.
    lang_bytes, lang_repos = Counter(), Counter()
    for r in originals:
        for l in r.get("languages") or []:
            lang_bytes[l["node"]["name"]] += l["size"]
        if r.get("primaryLanguage"):
            lang_repos[r["primaryLanguage"]["name"]] += 1
    total_bytes = sum(lang_bytes.values()) or 1
    languages = [{
        "name": k,
        "bytes": v,
        "share": round(100 * v / total_bytes, 1),
        "reposPrimary": lang_repos.get(k, 0),
    } for k, v in lang_bytes.most_common(10)]
    primary = [{"name": k, "repos": v} for k, v in lang_repos.most_common(8)]

    # 5. Top public projects by commits in the year.
    by_name = {r["name"]: r for r in public}
    top = []
    for name, n in commits_by_repo.most_common():
        r = by_name.get(name)
        if not r or r["isFork"]:
            continue
        if name.endswith("-pages") and name not in FEATURED_NOTES:
            FEATURED_NOTES[name] = "A public landing page for one of my websites."
        top.append({
            "name": name,
            "url": r["url"],
            "commits": n,
            "created": r["createdAt"][:10],
            "language": (r.get("primaryLanguage") or {}).get("name"),
            "stars": r["stargazerCount"],
            "note": FEATURED_NOTES.get(name) or "",
        })
        if len(top) == 12:
            break

    # 6. Every original public repo started in the year, for the project list.
    started = [{
        "name": r["name"],
        "url": r["url"],
        "created": r["createdAt"][:10],
        "language": (r.get("primaryLanguage") or {}).get("name"),
        "commits": commits_by_repo.get(r["name"], 0),
    } for r in sorted(originals, key=lambda r: r["createdAt"]) if r["createdAt"].startswith(str(year))]

    # 7. Streaks and peaks.
    best = cur = 0
    best_span = cur_start = None
    for d in days:
        if d["contributionCount"] > 0:
            if cur == 0:
                cur_start = d["date"]
            cur += 1
            if cur > best:
                best, best_span = cur, [cur_start, d["date"]]
        else:
            cur = 0
    busiest_day = max(days, key=lambda d: d["contributionCount"])
    busiest_month = max(months, key=lambda m: m["contributions"])
    most_repos_month = max(months, key=lambda m: m["publicReposCreated"])
    first_new = started[0] if started else None
    created_year = [r for r in public if r["createdAt"].startswith(str(year))]

    def fmt(d):
        y, m, dd = d.split("-")
        return f"{MONTHS[int(m) - 1]} {int(dd)}"

    milestones = []
    if first_new:
        milestones.append({"date": first_new["created"], "title": "First new public project of the year",
                           "text": f"{first_new['name']} was the first public repository started in {year}."})
    if len(top) > 1:
        milestones.append({"date": f"{year}-01-08", "title": "Neurooz begins",
                           "text": "neurooz, an ADHD-friendly productivity and money helper, was started in January."})
    milestones.append({"date": most_repos_month["month"] + "-01", "title": f"{most_repos_month['name']}: the big build-out",
                       "text": f"{most_repos_month['publicReposCreated']} public repositories were started in {most_repos_month['name']}, more than any other month."})
    milestones.append({"date": busiest_day["date"], "title": "Busiest day",
                       "text": f"{busiest_day['contributionCount']:,} contributions on {fmt(busiest_day['date'])}."})
    milestones.append({"date": best_span[0] if best_span else f"{year}-01-01", "title": "Longest streak",
                       "text": f"{best} days in a row with contributions, from {fmt(best_span[0])} to {fmt(best_span[1])}." if best_span else ""})
    milestones.append({"date": busiest_month["month"] + "-01", "title": f"{busiest_month['name']}: busiest month",
                       "text": f"{busiest_month['contributions']:,} contributions in {busiest_month['name']}."})
    milestones.append({"date": f"{year}-11-26", "title": "Linear A research goes public",
                       "text": "Late November brought public repositories for the Linear A and undeciphered-script research."})
    milestones.append({"date": f"{year}-12-28", "title": "Contest season",
                       "text": "In late December a run of accessible tools and research demos was built for hackathons and challenges."})
    milestones.sort(key=lambda x: x["date"])

    snapshot = {
        "generatedAt": dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat(),
        "year": year,
        "user": USER,
        "profileUrl": f"https://github.com/{USER}",
        "totals": {
            "contributions": c["contributionCalendar"]["totalContributions"],
            "publicCommits": c["totalCommitContributions"],
            "privateContributionsAggregate": c["restrictedContributionsCount"],
            "issues": c["totalIssueContributions"],
            "pullRequests": c["totalPullRequestContributions"],
            "reviews": c["totalPullRequestReviewContributions"],
            "repositoriesCreatedContributions": c["totalRepositoryContributions"],
            "publicRepos": len(public),
            "publicReposOriginal": len(originals),
            "publicReposForks": len(public) - len(originals),
            "publicReposCreatedInYear": len(created_year),
            "publicOriginalReposCreatedInYear": sum(1 for r in created_year if not r["isFork"]),
            "activeDays": sum(1 for d in days if d["contributionCount"] > 0),
            "daysInYear": len(days),
            "longestStreak": best,
            "longestStreakSpan": best_span,
            "stars": sum(r["stargazerCount"] for r in public),
        },
        "calendar": [{"date": d["date"], "count": d["contributionCount"]} for d in days],
        "months": months,
        "languages": languages,
        "primaryLanguages": primary,
        "topProjects": top,
        "projectsStarted": started,
        "milestones": milestones,
        "notes": {
            "privacy": "Only public repositories are named. Private work is included only in aggregate contribution counts.",
            "sources": "GitHub GraphQL contribution calendar and public repository metadata, read with the GitHub CLI.",
        },
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
