# Fixed daily calendars

The calendars cover every real date in 2026 and 2027: 365 each, no leap days.
`assets/daily/<year>.json` contains each date, its seed, puzzle and solution. The
seed is `dailySeed('FreeSud:hard-v1:' + ISO_DATE)` and the existing Hard generator
creates the puzzle. As elsewhere, Hard is a clue-count level, not a full logical
difficulty rating. Tests validate all 730 unique puzzles and every solution.

The files are committed and must not be changed after publication. The command
below prepares missing files, or verifies identical existing files and refuses
to overwrite different published puzzles:

```sh
npx --no-install tsx scripts/generate-daily-calendar.ts
```

The app loads these puzzles offline, without generation delays or server calls.
Dates use the device's local day. Earlier dates can be caught up; future dates
are disabled and checked again before starting. The displayed day updates at
local midnight and when the app returns to the foreground. 2027 is browsable in
advance, but its days unlock only on their actual dates. Dates beyond these two
prepared years require another calendar update.

## Strict daily rules

New daily games have `dailyRules: hard-v1`, the assigned seed and level Schwer.
Hints, solution reveals and Solve all singles are unavailable. Manual and
automatic pencil notes remain allowed. A wrong actual entry resets immediately
to the same puzzle and solution, with a new attempt ID, zero timer, empty notes
and no undo history. Merely writing an incorrect pencil note does not fail an
attempt. The session layer also rejects hint/single assistance independently of
the UI. Failed attempts never create completion records.

The current unfinished daily game resumes only for its matching date, seed and
fixed puzzle. Starting a different game replaces that active game, as before.
Older active daily saves are retained as ordinary practice games; their entries
are preserved. Historical statistics are kept. They do not retroactively grant
strict-calendar credit because their rules and assistance cannot be verified.

## Monthly trophies

Each month/year is a separate achievement: 24 for the two calendars. Completion
counts distinct dates with matching seed/rules, Hard, zero mistakes, zero hints
and zero single assistance. Missing, duplicate, future or historical unverified
dates cannot fill a month. Replaying a solved date never removes earned credit
or grants the month again. Results are saved in the existing local save store.

Twelve original trophy silhouettes/motifs, colours and names are drawn with native
Views and the already licensed Ionicons. Each includes FreeSud and its month/year
plaque. The calendar displays progress and the full collection. Earned trophies
also appear on Home/Statistics; a newly completed month is celebrated on the
victory screen. No new asset library, account or network permission is required.

## Verification for 0.3.5

All 47 tests, TypeScript, lint and metadata checks pass, including every prepared
daily puzzle and every month/year award boundary. The release APK builds with
versionCode 8 and the same certificate as 0.3.4. No real-device test is claimed.

The internal browser preview was checked at 390 × 844: date locks, 2027 preview,
past-day starts, missing hint/single buttons, immediate wrong-entry reset with
the same board and cleared timer, month selection returning to the calendar,
German/English lessons and live X-Wing/XY-Wing exclusions. A synthetic local
fixture with 30 completed January days and one final cell verified the new
monthly trophy on the victory screen and its retained calendar credit. These
fixtures were confined to an ignored loopback preview server and are not shipped.
