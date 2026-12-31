import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { agentIds, type Environment, type InstallAgent } from "./environment.ts";

export const downloads: Record<InstallAgent, string> = {
  codex: "https://developers.openai.com/codex/quickstart",
  claude: "https://code.claude.com/docs/en/overview",
  opencode: "https://opencode.ai/download",
};

const commands: Record<InstallAgent, readonly string[]> = {
  codex: ["codex"],
  claude: ["claude", "claude-desktop"],
  opencode: ["opencode"],
};

const bundles: Record<InstallAgent, readonly string[]> = {
  codex: ["ChatGPT.app", "Codex.app"],
  claude: ["Claude.app"],
  opencode: ["OpenCode.app"],
};

function applicationFolders(home: string): string[] {
  return process.platform === "darwin" ? ["/Applications", join(home, "Applications")] : [];
}

// ChatGPT.app was chat only until July 2026. The app that now includes Codex kept Codex's bundle ID.
function includesCodex(app: string): boolean {
  try {
    return readFileSync(join(app, "Contents/Info.plist"), "latin1").includes("com.openai.codex");
  } catch {
    return false;
  }
}

export function missingAgents(
  env: Environment,
  variables: NodeJS.ProcessEnv,
  folders: readonly string[] = applicationFolders(env.home),
): InstallAgent[] {
  const PATH = variables.PATH ?? "";
  const data = variables.XDG_DATA_HOME || join(env.home, ".local/share");
  const traces: Record<InstallAgent, string> = {
    codex: join(env.codex, "sessions"),
    claude: env.claudeState,
    opencode: join(data, "opencode"),
  };

  return agentIds.filter((id) => {
    const apps = folders.flatMap((folder) => bundles[id].map((name) => join(folder, name)));
    return (
      !commands[id].some((name) => Bun.which(name, { PATH })) &&
      !existsSync(traces[id]) &&
      !apps.some(id === "codex" ? includesCodex : existsSync)
    );
  });
}
