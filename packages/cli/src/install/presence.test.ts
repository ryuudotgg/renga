import { afterEach, beforeEach, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { environment } from "./environment.ts";
import { missingAgents } from "./presence.ts";

let home: string;

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "renga-presence-"));
});

afterEach(() => {
  rmSync(home, { recursive: true, force: true });
});

function missing(variables: NodeJS.ProcessEnv = {}) {
  const env = { HOME: home, PATH: join(home, "bin"), ...variables };
  return missingAgents(environment(env), env, [join(home, "Applications")]);
}

function file(path: string, content = "com.openai.codex") {
  mkdirSync(dirname(join(home, path)), { recursive: true });
  writeFileSync(join(home, path), content, { mode: 0o755 });
}

test("Renga's own files don't count as the app", () => {
  file(".codex/hooks.json");
  file(".claude/settings.json");
  file(".config/opencode/plugins/renga.ts");

  expect(missing()).toEqual(["codex", "claude", "opencode"]);
});

test("a chat only ChatGPT app doesn't count as Codex", () => {
  file("Applications/ChatGPT.app/Contents/Info.plist", "com.openai.chat");
  expect(missing()).toContain("codex");
});

test.each([
  ["codex", "bin/codex"],
  ["codex", "Applications/ChatGPT.app/Contents/Info.plist"],
  ["codex", "Applications/Codex.app/Contents/Info.plist"],
  ["codex", ".codex/sessions/2026/12/31/rollout.jsonl"],
  ["claude", "bin/claude"],
  ["claude", "bin/claude-desktop"],
  ["claude", "Applications/Claude.app/Contents/Info.plist"],
  ["claude", ".claude.json"],
  ["opencode", "bin/opencode"],
  ["opencode", "Applications/OpenCode.app/Contents/Info.plist"],
  ["opencode", ".local/share/opencode/opencode.db"],
] as const)("%s is found by %s", (agent, path) => {
  file(path);

  expect(missing()).toEqual(
    (["codex", "claude", "opencode"] as const).filter((id) => id !== agent),
  );
});

test("custom locations are the ones searched", () => {
  file("codex-home/sessions/rollout.jsonl");
  file("claude-config/.claude.json");
  file("data/opencode/opencode.db");

  expect(
    missing({
      CODEX_HOME: join(home, "codex-home"),
      CLAUDE_CONFIG_DIR: join(home, "claude-config"),
      XDG_DATA_HOME: join(home, "data"),
    }),
  ).toEqual([]);
});
