import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type AgentId = "antigravity" | "claude" | "cursor" | "codex" | "gemini";
export type InstallScope = "global" | "project";

export interface AgentTarget {
  id: AgentId;
  label: string;
  globalDir: string;
  projectDir: string;
  detectDir: string;
}

export function getAgentTargets(
  homeDir = os.homedir(),
  cwd = process.cwd()
): AgentTarget[] {
  return [
    {
      id: "antigravity",
      label: "Antigravity",
      globalDir: path.join(homeDir, ".gemini", "config", "skills"),
      projectDir: path.join(cwd, ".agent", "skills"),
      detectDir: path.join(homeDir, ".gemini", "config"),
    },
    {
      id: "claude",
      label: "Claude Code",
      globalDir: path.join(homeDir, ".claude", "skills"),
      projectDir: path.join(cwd, ".claude", "skills"),
      detectDir: path.join(homeDir, ".claude"),
    },
    {
      id: "cursor",
      label: "Cursor",
      globalDir: path.join(homeDir, ".cursor", "skills"),
      projectDir: path.join(cwd, ".cursor", "skills"),
      detectDir: path.join(homeDir, ".cursor"),
    },
    {
      id: "codex",
      label: "Codex CLI",
      globalDir: path.join(homeDir, ".codex", "skills"),
      projectDir: path.join(cwd, ".codex", "skills"),
      detectDir: path.join(homeDir, ".codex"),
    },
    {
      id: "gemini",
      label: "Gemini CLI",
      globalDir: path.join(homeDir, ".gemini", "skills"),
      projectDir: path.join(cwd, ".gemini", "skills"),
      detectDir: path.join(homeDir, ".gemini"),
    },
  ];
}

export function detectInstalledTargets(
  homeDir = os.homedir(),
  cwd = process.cwd()
): AgentTarget[] {
  return getAgentTargets(homeDir, cwd).filter((t) => fs.existsSync(t.detectDir));
}

export function resolveTargetList(
  requested: AgentId | "auto" | "all",
  homeDir = os.homedir(),
  cwd = process.cwd()
): AgentTarget[] {
  const all = getAgentTargets(homeDir, cwd);
  if (requested === "all") return all;
  if (requested === "auto") {
    const detected = detectInstalledTargets(homeDir, cwd);
    return detected.length > 0 ? detected : [all[0]];
  }
  const found = all.find((t) => t.id === requested);
  if (!found) {
    throw new Error(
      `Unknown target '${requested}'. Valid targets: ${all.map((t) => t.id).join(", ")}, auto, all`
    );
  }
  return [found];
}
