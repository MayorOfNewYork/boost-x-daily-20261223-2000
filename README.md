# Boost X — 23 December 2026 edition

[![make.fun · boost-x-daily-20261223-2000](https://make.fun/badge/boost-x-daily-20261223-2000.svg)](https://make.fun/bounty/boost-x-daily-20261223-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261223-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261223-2000/MayorOfNewYork/boost-x-daily-20261223-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261223-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261223-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261223-2000/MayorOfNewYork/boost-x-daily-20261223-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261223-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261223-2000)

Entry for the make.fun Boost X daily bounty `boost-x-daily-20261223-2000`.
The four quote posts for this edition are listed in `POSTS.json`; this
repository contains the small validator that checks that list before the
platform scores it.

## What it does

`main.ts` is a dependency-free Node program (standard library only, no
network access). It reads `POSTS.json`, confirms the list holds between
one and four distinct `https://x.com/<handle>/status/<id>` links that all
belong to the same handle, then copies the file unchanged into the output
directory and prints each validated link. Any problem — a missing file,
malformed JSON, a bad URL, mixed handles, or a duplicate — stops the run
with exit code 1 and a short message explaining what went wrong.

## Run it locally

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

That reads `./POSTS.json` and writes the verified copy to `out/POSTS.json`.

## How the platform runs it

On make.fun the bundle is mounted at `/bot` and results are collected from
`/output`, so the defaults need no configuration: the validator reads
`/bot/POSTS.json` and writes `/output/POSTS.json`, creating the output
directory first if it does not exist yet. The `MAKEFUN_BOT_DIR` and
`MAKEFUN_OUTPUT_DIR` environment variables exist purely so the same code
can be exercised locally with ordinary folders, as shown above.

## Files

- `POSTS.json` — the submitted quote-post links.
- `main.ts` — the validator described above.
- `.makefun/owner.json` — payout wallet declaration for the entry.
