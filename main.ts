// Boost make.fun's newest posts on X — entry program (Node 22, stdlib only).
//
// Reads POSTS.json from the repository root: a JSON object {"posts": [...]}
// naming 1-4 of the entrant's own posts on X. Each address must look like
// https://x.com/<handle>/status/<id> (twitter.com, www./mobile. prefixes and
// /i/web/status/<id> are read the same way). Every post must come from one
// public X account, never @makefunai, and no post may be named twice.
//
// On a valid list the program copies POSTS.json into the output directory and
// writes a deterministic strategy.json beside it (fixed key order, no clock,
// no randomness), then exits 0. It makes no network calls and installs
// nothing, so the grader can run it twice and get identical bytes.
//
// The posts themselves are the entry: each one quotes or directly replies to
// a different @makefunai post from the pool (floor post
// https://x.com/makefunai/status/2127530658725556464 and everything after
// it), carries make.fun and/or @makefunai plus the entrant's play code in its
// own words, and the same account liked each @makefunai post it answers.
// Nothing this program writes is scored; the house reads POSTS.json from the
// repository and the posts, quotes and likes from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const COMPETITION = 'boost-x-daily-20261202-0600';
const PLAY_CODE = 'makefun-village-coral-towel';
const FLOOR_POST_ID = '2127530658725556464';

// The pool posts this entry answers, in the order of the entrant's posts:
// Tyler Yin, Nat Eliason, Geoff Teehan, then the floor post itself.
const POOL_POST_IDS = [
  '2127677216289063286',
  '2127762996738888175',
  '2127627216611860688',
  '2127530658725556464',
];

const STATUS_URL = new RegExp(
  '^https?://(?:www\\.|mobile\\.)?(?:x\\.com|twitter\\.com)' +
    '/(?:i/web/status/|([A-Za-z0-9_]{1,15})/status/)' +
    '(\\d{15,20})(?:[?#].*)?$',
);

function die(reason: string): never {
  console.error(`POSTS.json invalid: ${reason}`);
  process.exit(1);
}

function loadPosts(): unknown {
  const path = join(BOT_DIR, 'POSTS.json');
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch (error) {
    die(`cannot be read at ${path}: ${(error as Error).message}`);
  }
  try {
    return JSON.parse(text!);
  } catch (error) {
    die(`is not valid JSON: ${(error as Error).message}`);
  }
}

function parseStatusUrl(value: unknown): { handle: string | null; id: string } {
  if (typeof value !== 'string') {
    die('every entry in "posts" must be a string URL');
  }
  const trimmed = value.trim();
  const match = STATUS_URL.exec(trimmed);
  if (match === null) {
    die(`not an x.com status URL: ${value}`);
  }
  return { handle: match[1] === undefined ? null : match[1].toLowerCase(), id: match[2]! };
}

function validatePosts(doc: unknown): { handle: string; ids: string[] } {
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) {
    die('must be an object of the form {"posts": [...]}');
  }
  const posts = (doc as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    die('"posts" must be an array of x.com status URLs');
  }
  if (posts.length < 1) {
    die('"posts" names no post');
  }
  if (posts.length > 4) {
    die(`"posts" names ${posts.length} posts, at most 4 are allowed`);
  }
  const parsed = posts.map(parseStatusUrl);
  const handles = parsed.map((p) => p.handle).filter((h): h is string => h !== null);
  if (handles.length === 0) {
    die('at least one post must carry its account handle in the URL');
  }
  const account = handles[0]!;
  if (handles.some((h) => h !== account)) {
    const seen = [...new Set(handles)];
    die(`all posts must come from one X account, got: ${seen.join(', ')}`);
  }
  if (account === 'makefunai') {
    die('the posts must be your own, never @makefunai\'s');
  }
  const ids = parsed.map((p) => p.id);
  if (new Set(ids).size !== ids.length) {
    die('the same post is named more than once');
  }
  return { handle: account, ids };
}

function buildStrategy(account: string, ids: string[]): Record<string, unknown> {
  return {
    account,
    competition: COMPETITION,
    floorPostId: FLOOR_POST_ID,
    playCode: PLAY_CODE,
    poolPostIds: POOL_POST_IDS.slice(0, ids.length),
    postCount: ids.length,
    postIds: ids,
    strategy:
      'Quote a different @makefunai pool post per post, each in its own words ' +
      'carrying make.fun and the play code, and like each @makefunai post answered.',
  };
}

const checked = validatePosts(loadPosts());

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (error) {
  console.error(`POSTS.json could not be copied: ${(error as Error).message}`);
  process.exit(1);
}
writeFileSync(
  join(OUTPUT_DIR, 'strategy.json'),
  JSON.stringify(buildStrategy(checked.handle, checked.ids), null, 2) + '\n',
  'utf8',
);
console.log(
  `ok: ${checked.ids.length} post(s) from @${checked.handle} -> ` +
    `${join(OUTPUT_DIR, 'POSTS.json')} and ${join(OUTPUT_DIR, 'strategy.json')}`,
);
