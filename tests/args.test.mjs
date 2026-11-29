import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs, splitRawArgumentString } from "../plugins/grok-build/scripts/lib/args.mjs";

test("parseArgs handles value, boolean, and alias options", () => {
  const result = parseArgs(["--cwd", "/tmp", "--json", "-m", "model-x", "remaining"], {
    valueOptions: ["cwd", "model"],
    booleanOptions: ["json"],
    aliasMap: { m: "model" }
  });

  assert.deepEqual(result.options, {
    cwd: "/tmp",
    json: true,
    model: "model-x"
  });
  assert.deepEqual(result.positionals, ["remaining"]);
});

test("splitRawArgumentString respects quotes and escapes", () => {
  const tokens = splitRawArgumentString(`review --base main "focus on auth" keep\\ going`);
  assert.deepEqual(tokens, ["review", "--base", "main", "focus on auth", "keep going"]);
});

test("splitRawArgumentString keeps apostrophes in prose", () => {
  assert.deepEqual(splitRawArgumentString("don't break the user's auth"), [
    "don't", "break", "the", "user's", "auth"
  ]);
  assert.deepEqual(splitRawArgumentString("--base='feature branch' the quote \"never ends"), [
    "--base=feature branch", "the", "quote", "\"never ends"
  ]);
});

test("parseArgs preserves unknown dash-prefixed words after prompt text when enabled", () => {
  const result = parseArgs(
    ["--typo", "compare", "-O2", "vs", "-O3", "and", "--inline", "--wait"],
    { booleanOptions: ["wait"], unknownMode: "warn", preserveUnknownAfterPositional: true }
  );
  assert.deepEqual(result.positionals, ["compare", "-O2", "vs", "-O3", "and", "--inline"]);
  assert.deepEqual(result.unknown, ["--typo"]);
  assert.deepEqual(result.options, { wait: true });
});

test("parseArgs throws when a value option is missing its value", () => {
  assert.throws(
    () =>
      parseArgs(["--model"], {
        valueOptions: ["model"]
      }),
    /Missing value for --model/
  );
});

test("parseArgs can warn on unknown long options without treating them as positionals", () => {
  const result = parseArgs(["--scpoe", "working-tree", "focus text"], {
    valueOptions: ["scope"],
    unknownMode: "warn"
  });
  assert.deepEqual(result.unknown, ["--scpoe"]);
  assert.deepEqual(result.positionals, ["working-tree", "focus text"]);
  assert.equal(result.options.scope, undefined);
});
