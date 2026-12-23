// Boost X entry validator for boost-x-daily-20261223-2000.
//
// The make.fun runner mounts the bot bundle at /bot and collects
// results from /output. Both locations can be overridden with the
// MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR environment variables, which
// makes local runs easy without changing any code.
//
// Input : <bot dir>/POSTS.json  shaped as { "posts": [url, ...] }
// Output: <output dir>/POSTS.json, a byte-identical copy of the input,
//         plus one printed line per validated link.
//
// Validation rules:
//   - between 1 and 4 posts, inclusive
//   - every entry is an https://x.com/<handle>/status/<digits> URL,
//     optionally followed by a single trailing slash
//   - all entries belong to the same handle
//   - no duplicate links (a trailing slash does not make a new link)
//
// The program uses only the Node standard library and never touches
// the network, so it behaves identically offline and in the sandbox.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputPath = join(botDir, "POSTS.json");
const outputPath = join(outputDir, "POSTS.json");

const STATUS_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function readInput(): Buffer {
  try {
    return readFileSync(inputPath);
  } catch {
    return fail(`cannot read ${inputPath}`);
  }
}

function parsePosts(raw: Buffer): string[] {
  let data: unknown;
  try {
    data = JSON.parse(raw.toString("utf8"));
  } catch {
    return fail("POSTS.json is not valid JSON");
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return fail('POSTS.json must be an object like {"posts":[...]}');
  }
  const posts = (data as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    return fail('POSTS.json must contain a "posts" array');
  }
  if (posts.length < 1 || posts.length > 4) {
    return fail(`expected 1 to 4 posts, found ${posts.length}`);
  }
  for (const entry of posts) {
    if (typeof entry !== "string") {
      return fail("every post entry must be a string URL");
    }
  }
  return posts as string[];
}

function validate(posts: string[]): void {
  const seen = new Set<string>();
  let handle: string | null = null;
  for (const url of posts) {
    const match = STATUS_URL.exec(url);
    if (!match) {
      fail(`invalid X status URL: ${url}`);
    }
    const [, owner, statusId] = match;
    if (handle === null) {
      handle = owner.toLowerCase();
    } else if (owner.toLowerCase() !== handle) {
      fail(`all posts must share one handle; saw @${handle} and @${owner}`);
    }
    const canonical = `${handle}/${statusId}`;
    if (seen.has(canonical)) {
      fail(`duplicate post link: ${url}`);
    }
    seen.add(canonical);
  }
}

function main(): void {
  const raw = readInput();
  const posts = parsePosts(raw);
  validate(posts);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, raw);
  for (const url of posts) {
    console.log(url);
  }
}

main();
