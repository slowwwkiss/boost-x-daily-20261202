# Boost make.fun's newest posts on X

Entry for make.fun competition `boost-x-daily-20261202-0600`
("Boost make.fun's newest posts on X", $100 shared by the top 50).
Deadline: 3 December 2026, 13:00 WIB (2026-12-03T06:00:00Z).

## The entry

Four posts from the public X account @kimvybe_, each one a quote of a
different post by @makefunai from the pool (floor post
https://x.com/makefunai/status/2127530658725556464 and everything after it).
Every post carries make.fun and/or @makefunai plus the play code
`makefun-village-coral-towel` in its own words, and @kimvybe_ liked each
@makefunai post it answers before submitting.

Pool posts answered, in order:

1. Tyler Yin (AI Designer, $7.7K/mo) — https://x.com/makefunai/status/2127677216289063286
2. Nat Eliason (Felix, AI agent with its own Stripe account, $14,434) — https://x.com/makefunai/status/2127762996738888175
3. Geoff Teehan and his son Sam (Dialed memory games, 50M+ plays) — https://x.com/makefunai/status/2127627216611860688
4. Floor post: Make Minecraft leaderboard — https://x.com/makefunai/status/2127530658725556464

The four quote posts are listed in `POSTS.json`. The file currently holds a
placeholder address (a syntactically valid URL that names no real post) and
must be replaced with the four real @kimvybe_ post URLs before submitting.

## The program

`main.ts` (Node 22, standard library only, no network) validates `POSTS.json`
at the repository root — a list of 1–4 x.com status URLs, all from one X
account, never @makefunai — copies it to the output directory and writes a
deterministic `strategy.json` beside it. Two runs produce identical bytes.

Run it locally:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
