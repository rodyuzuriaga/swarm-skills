import fs from "node:fs";
import path from "node:path";
import type { SkillMeta } from "./registry.js";
import type { AgentTarget, InstallScope } from "./targets.js";
import { sha256File } from "./validator.js";

export interface InstallAction {
  skill: string;
  target: string;
  destination: string;
  sha256?: string;
  status: "installed" | "updated" | "skipped" | "dry-run" | "removed" | "not-found";
}

export interface LockfileEntry {
  version: string;
  sha256: string;
  installedAt: string;
}

export interface Lockfile {
  schemaVersion: 1;
  skills: Record<string, LockfileEntry>;
}

export interface VerifyEntry {
  skill: string;
  target: string;
  status: "ok" | "modified" | "missing";
  expectedSha256: string;
  actualSha256: string | null;
}

const LOCKFILE_NAME = "swarm-skills.lock.json";

function copyDirectoryRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function readLockfile(baseDir: string): Lockfile {
  const lockPath = path.join(baseDir, LOCKFILE_NAME);
  if (!fs.existsSync(lockPath)) {
    return { schemaVersion: 1, skills: {} };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(lockPath, "utf8")) as Lockfile;
    if (parsed && parsed.skills && typeof parsed.skills === "object") {
      return parsed;
    }
  } catch {
    // rebuild clean lockfile
  }
  return { schemaVersion: 1, skills: {} };
}

function writeLockfile(baseDir: string, lock: Lockfile): void {
  fs.mkdirSync(baseDir, { recursive: true });
  const lockPath = path.join(baseDir, LOCKFILE_NAME);
  fs.writeFileSync(lockPath, `${JSON.stringify(lock, null, 2)}\n`, "utf8");
}

export function installSkills(
  skills: SkillMeta[],
  targets: AgentTarget[],
  options: {
    scope: InstallScope;
    force?: boolean;
    dryRun?: boolean;
  }
): InstallAction[] {
  const actions: InstallAction[] = [];

  for (const target of targets) {
    const baseDir = options.scope === "global" ? target.globalDir : target.projectDir;
    const lock = readLockfile(baseDir);
    let lockDirty = false;

    for (const skill of skills) {
      const dest = path.join(baseDir, skill.name);
      const exists = fs.existsSync(dest);
      const digest = sha256File(skill.skillFilePath);

      if (options.dryRun) {
        actions.push({
          skill: skill.name,
          target: target.label,
          destination: dest,
          sha256: digest,
          status: "dry-run",
        });
        continue;
      }

      if (exists && !options.force) {
        actions.push({
          skill: skill.name,
          target: target.label,
          destination: dest,
          sha256: digest,
          status: "skipped",
        });
        continue;
      }

      if (exists) {
        fs.rmSync(dest, { recursive: true, force: true });
      }
      copyDirectoryRecursive(skill.dirPath, dest);

      lock.skills[skill.name] = {
        version: skill.version,
        sha256: digest,
        installedAt: new Date().toISOString(),
      };
      lockDirty = true;

      actions.push({
        skill: skill.name,
        target: target.label,
        destination: dest,
        sha256: digest,
        status: exists ? "updated" : "installed",
      });
    }

    if (lockDirty && !options.dryRun) {
      writeLockfile(baseDir, lock);
    }
  }

  return actions;
}

export function removeSkills(
  skillNames: string[],
  targets: AgentTarget[],
  options: {
    scope: InstallScope;
    dryRun?: boolean;
  }
): InstallAction[] {
  const actions: InstallAction[] = [];

  for (const target of targets) {
    const baseDir = options.scope === "global" ? target.globalDir : target.projectDir;
    const lock = readLockfile(baseDir);
    let lockDirty = false;

    for (const name of skillNames) {
      const dest = path.join(baseDir, name);
      if (!fs.existsSync(dest)) {
        actions.push({
          skill: name,
          target: target.label,
          destination: dest,
          status: "not-found",
        });
        continue;
      }

      if (options.dryRun) {
        actions.push({
          skill: name,
          target: target.label,
          destination: dest,
          status: "dry-run",
        });
        continue;
      }

      fs.rmSync(dest, { recursive: true, force: true });
      if (lock.skills[name]) {
        delete lock.skills[name];
        lockDirty = true;
      }
      actions.push({
        skill: name,
        target: target.label,
        destination: dest,
        status: "removed",
      });
    }

    if (lockDirty && !options.dryRun) {
      writeLockfile(baseDir, lock);
    }
  }

  return actions;
}

export function verifyInstalledSkills(
  targets: AgentTarget[],
  scope: InstallScope
): VerifyEntry[] {
  const results: VerifyEntry[] = [];

  for (const target of targets) {
    const baseDir = scope === "global" ? target.globalDir : target.projectDir;
    const lock = readLockfile(baseDir);

    for (const [name, entry] of Object.entries(lock.skills)) {
      const skillFile = path.join(baseDir, name, "SKILL.md");
      if (!fs.existsSync(skillFile)) {
        results.push({
          skill: name,
          target: target.label,
          status: "missing",
          expectedSha256: entry.sha256,
          actualSha256: null,
        });
        continue;
      }
      const actual = sha256File(skillFile);
      results.push({
        skill: name,
        target: target.label,
        status: actual === entry.sha256 ? "ok" : "modified",
        expectedSha256: entry.sha256,
        actualSha256: actual,
      });
    }
  }

  return results;
}
