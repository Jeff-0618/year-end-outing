# Year-End Countdown 2026 — project notes (for Claude and for the owner)

> 给主人的一句话：这份文件是“项目地图”。以后让 Claude（聊天里读 GitHub，或 Claude Code）看这个项目时，它先读这里，就知道**改什么要去哪里改**。

## What this is
A static website (no build tools, plain HTML/CSS/JS). It is the **trip page** for a church group's Year-End Countdown 2026 (31 Dec 2026 – 1 Jan 2027, 1 night) at **Aoya Villa** in Taman Cheng Setia, Cheng, Melaka (booked on Airbnb, listing 32632119, host Karen). Everyone opens one link on their phone and sees: a countdown, the villa (address, rules, facilities, photos), how long the drive from the church takes (smooth / busy / very busy), the schedule, and a map + list of nearby food, marts, malls, sights and hospitals with distance and drive time.

- Hosted on Vercel, deployed from the GitHub repo `Jeff-0618/year-end-outing`. The repo root IS this project folder: Vercel serves `index.html`, `app.js`, `styles.css`, `config.js` and `data/` straight from it, so **no bundling and no build step**.
- Page language: English + Chinese toggle (EN / 中). Every text is `{ en: "...", zh: "..." }` inside `data/trip.js`; the buttons and headings are in the `UI` word list at the top of `app.js`.
- The page is PUBLIC (anyone with the link). **Never put door/lockbox codes, the host's phone number or anyone's personal details in the files.** The owner sends those privately.
- **History:** until 1 Dec 2026 this was a "choose where to stay" site (compare page, votes, comments, Google sign-in). The owner chose "delete everything and rebuild" once the villa was booked. The old site is kept in git: `git tag old-site-v14` (local tag, commit `54c0949`). To look at it: `git show old-site-v14:app.js`. To bring a file back: `git checkout old-site-v14 -- <path>`.

## Where to change what
| I want to change… | Edit this file |
|---|---|
| the plan for 30 Dec – 1 Jan | `data/trip.js` → `schedule.programme`, one line per item: `at`, `end` (optional), `icon`, `title`, `note`, `go` (optional: `"villa"` or a place id, adds Google Maps and Waze buttons). Times need `+08:00`. The page sorts by time, marks what is going on now and what is next, and fades what is over. |
| villa facts: address, rules, facilities, photos, "still to confirm" list | `data/trip.js` → `villa` |
| nearby places (add, remove, rating) | `data/trip.js` → `places` (needs `lat`, `lng`, `rating`, `reviews`, `route`) |
| drive times | `data/trip.js` → `routes` (and `klSlots` for church ↔ villa) |
| buttons / headings / sentences on the page, both languages | `app.js` → the `UI` object at the top (`en:` and `zh:`) |
| behaviour (countdown, map, filters, photo viewer) | `app.js` |
| looks | `styles.css` |
| Google Sheet link / sign-in id (not used by the page yet) | `config.js` |

## Data rules
- Do not invent facts. If something is unknown, write it in `villa.toConfirm` instead of guessing.
- Airbnb photo URLs in `villa.photos` must have NO query string (`https://a0.muscache.com/im/pictures/<id>.jpg`). `app.js` adds `?im_w=720` / `?im_w=1200` itself; a second `?` breaks the image. Airbnb only serves some widths: 480, 720, 1200 work.
- Address: `31, Jalan CS 9, 76450 Melaka` is the address Airbnb gave after booking. Google Maps places "Aoya Premium Villa" at `31, Jalan CS 14` (about 250 m away) and several Airbnb listings use the same villa photos. The owner was asked to confirm the gate with the host. `villa.pinNote` shows this on the page: delete that line once the host has confirmed.
- Villa rules (from Airbnb, checked 1 Dec 2026): check-in from 3 pm, check-out before 12 noon, quiet hours 10 pm–7 am, swimming until 10 pm, RM500 refundable deposit paid at check-in, no food/drink in KTV room and bedrooms, up to 40 people, RM50 per person per night from the 21st person. Midnight falls inside quiet hours.
- Ratings and review counts of places are Google Maps numbers from 1 Dec 2026. Xiaohongshu cannot be searched from here, so restaurants were chosen by Google rating; Hoe Kee and Nancy's Kitchen were added from popular travel lists. Capitol Satay Celup was left out because a web source says it closed in 2021.

## How the travel times were measured (so they can be redone)
- Source: Google Maps directions in the built-in browser, driving, from the villa point `2.279748,102.2077324` (Google's point for `31, Jalan CS 9`) to each place.
- Departure time is set with a URL: `https://www.google.com/maps/dir/<from>/<to>/data=!3m1!4b1!4m6!4m5!2m3!6e0!7e2!8j<unix seconds>!3e0`. Google then shows "typically X–Y min" for that departure. The unix time must be the real instant (Malaysia is UTC+8: 6 am MYT on 31 Dec 2026 = `1798668000`, 6 pm = `1798711200`). The page text shows times in the browser's own time zone, ignore that.
- `lo` = the lowest "typically" time seen (quiet time, 6 am). `hi` = the highest (6 pm). "Smooth" = `lo`, "Busy" = `hi`, "Very busy" = `hi × veryBusyFactor` (1.5). The last one is OUR allowance, not Google data, and the page says so. Google's "typically" times come from normal days, not holiday jams.
- Church ↔ villa: church = Full Gospel Assembly KL, Jalan Kuchai Lama (`3.0901447,101.6764605`), 126 km via the North–South Expressway; 7 departure times are in `klSlots`.
- Re-measure before the trip if you want fresher numbers, and update `updated` at the top of `data/trip.js`.

## Normal workflow for a change
1. Edit the files above.
2. Preview: double-click `start.bat`, open http://localhost:8000.
3. Whenever a `.js` or `.css` file changes, bump the `?v=N` number on every script and stylesheet tag in `index.html` (all of them, to the same new number; now `20`). Otherwise phones keep the old file.
4. GitHub Desktop → write a summary → Commit to main → Push origin. Vercel updates in about 30 seconds.

## Legacy (not used by the page now)
- `tools/google-sheet-script.gs` is the Apps Script that stored votes and comments in the owner's Google Sheet (see `GOOGLE-SHEET-SETUP.md`). It is kept for a possible later "who is coming" list or checklist. `config.js` still holds the `sheetUrl` and `googleClientId` for it. If it is used again, paste ONLY `tools/google-sheet-script.gs` into Apps Script (keep `CLIENT_ID` and `ADMIN_EMAILS`), then Deploy → Manage deployments → New version.
- `tools/removed-places.json` is a backup of old candidate places. Do not delete it.

## Still to do (the owner said "later")
- Cost split (villa price per person, the RM500 deposit) and a "what to bring / who brings what" checklist. The villa price was RM1,989 for 16 guests when checked on 4 Nov 2026; confirm against the Airbnb receipt before showing a number.

## About the owner
- Corporate secretarial assistant; beginner programmer on Windows (PowerShell, VS Code, GitHub Desktop). Talks in Chinese — reply in Chinese, keep website copy in English (with a Chinese version).
- Before a bigger design change: explain the proposed change first and wait for a yes. Give small steps, say exactly which file and which line to change.
- Not tested for real: real phones, the owner's Google account. Ask the owner to try the page on two phones after changes.
- PowerShell 5.1 pitfall: `Get-Content` / `Set-Content` without `-Encoding utf8` corrupts the Chinese text in files. Edit files with the editor tools, not with `Get-Content | Set-Content`.
