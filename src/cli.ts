#!/usr/bin/env node
import fs from "node:fs";
import { installSkills, removeSkills, verifyInstalledSkills } from "./installer.js";
import { findSkill, loadSkillsRegistry } from "./registry.js";
import {
  detectInstalledTargets,
  getAgentTargets,
  resolveTargetList,
  type AgentId,
  type InstallScope,
} from "./targets.js";
import { scanPathForThreats, validateAllSkills } from "./validator.js";

const VERSION = "0.1.0";

function printHelp(): void {
  console.log(`swarm-skills v${VERSION}

Usage:
  swarm-skills list [--category <cat>] [--json]
  swarm-skills info <skill>
  swarm-skills add <skill...|all> [--category <cat>] [options]
  swarm-skills remove <skill...|all> [options]
  swarm-skills verify [options]
  swarm-skills scan <path> [--json]
  swarm-skills targets [--json]
  swarm-skills doctor [--json]

Options:
  --target <agent>   antigravity | claude | cursor | codex | gemini | auto | all (default: auto)
  --scope <scope>    global | project (default: global)
  --category <cat>   Filter skills by category (swarm, ui, testing, systems, desktop, security, devops, embedded, typescript)
  --force            Overwrite existing installed skills
  --dry-run          Preview changes without writing files
  --json             Emit machine-readable JSON output
  --help, -h         Show help
  --version, -v      Show version
`);
}

function parseFlags(args: string[]): {
  positional: string[];
  target: AgentId | "auto" | "all";
  scope: InstallScope;
  category: string | null;
  force: boolean;
  dryRun: boolean;
  all: boolean;
  json: boolean;
} {
  const positional: string[] = [];
  let target: AgentId | "auto" | "all" = "auto";
  let scope: InstallScope = "global";
  let category: string | null = null;
  let force = false;
  let dryRun = false;
  let all = false;
  let json = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--target" && i + 1 < args.length) {
      target = args[++i] as AgentId | "auto" | "all";
    } else if (arg === "--scope" && i + 1 < args.length) {
      const val = args[++i];
      if (val !== "global" && val !== "project") {
        throw new Error(`Invalid scope '${val}'. Use 'global' or 'project'.`);
      }
      scope = val;
    } else if ((arg === "--category" || arg === "-c") && i + 1 < args.length) {
      category = args[++i].trim().toLowerCase();
    } else if (arg === "--force" || arg === "-f") {
      force = true;
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--all") {
      all = true;
    } else if (arg === "--json") {
      json = true;
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    } else {
      throw new Error(`Unknown option '${arg}'`);
    }
  }

  return { positional, target, scope, category, force, dryRun, all, json };
}

export function runCli(argv: string[]): number {
  const [command, ...rest] = argv;

  if (!command || command === "--help" || command === "-h" || command === "help") {
    printHelp();
    return 0;
  }

  if (command === "--version" || command === "-v") {
    console.log(VERSION);
    return 0;
  }

  try {
    if (command === "list") {
      const opts = parseFlags(rest);
      const allSkills = loadSkillsRegistry();
      const skills = opts.category
        ? allSkills.filter((s) => s.category.toLowerCase() === opts.category)
        : allSkills;
      if (opts.json) {
        console.log(
          JSON.stringify(
            skills.map(({ name, category, version, description, tags }) => ({
              name,
              category,
              version,
              description,
              tags,
            })),
            null,
            2
          )
        );
        return 0;
      }
      if (skills.length === 0) {
        console.log("No skills found.");
        return 1;
      }
      const pad = Math.max(...skills.map((s) => s.name.length)) + 2;
      for (const s of skills) {
        console.log(`${s.name.padEnd(pad)} [${s.category}] ${s.description}`);
      }
      return 0;
    }

    if (command === "info") {
      const name = rest[0];
      if (!name) {
        console.error("Usage: swarm-skills info <skill>");
        return 1;
      }
      const skill = findSkill(name);
      if (!skill) {
        console.error(`Skill '${name}' not found.`);
        return 1;
      }
      console.log(fs.readFileSync(skill.skillFilePath, "utf8"));
      return 0;
    }

    if (command === "targets") {
      const opts = parseFlags(rest);
      const allTargets = getAgentTargets();
      const detectedIds = new Set(detectInstalledTargets().map((t) => t.id));
      if (opts.json) {
        console.log(
          JSON.stringify(
            allTargets.map((t) => ({
              id: t.id,
              label: t.label,
              detected: detectedIds.has(t.id),
              globalDir: t.globalDir,
              projectDir: t.projectDir,
            })),
            null,
            2
          )
        );
        return 0;
      }
      for (const t of allTargets) {
        const marker = detectedIds.has(t.id) ? "detected" : "not detected";
        console.log(`${t.id.padEnd(14)} ${marker.padEnd(14)} ${t.globalDir}`);
      }
      return 0;
    }

    if (command === "doctor") {
      const opts = parseFlags(rest);
      const report = validateAllSkills();
      if (opts.json) {
        console.log(JSON.stringify(report, null, 2));
        return report.ok ? 0 : 1;
      }
      for (const issue of report.issues) {
        const prefix = issue.severity === "error" ? "ERROR" : "WARN ";
        console.log(`${prefix} [${issue.skill}] (${issue.rule}) ${issue.message}`);
      }
      if (report.ok) {
        console.log(`OK: ${report.skillsChecked} skills validated with 0 errors.`);
        return 0;
      }
      console.error(`FAIL: validation errors found across ${report.skillsChecked} skills.`);
      return 1;
    }

    if (command === "scan") {
      const opts = parseFlags(rest);
      const targetPath = opts.positional[0];
      if (!targetPath) {
        console.error("Usage: swarm-skills scan <file-or-directory> [--json]");
        return 1;
      }
      const report = scanPathForThreats(targetPath);
      if (opts.json) {
        console.log(JSON.stringify(report, null, 2));
        return report.ok ? 0 : 1;
      }
      for (const f of report.findings) {
        const tag = f.severity === "critical" ? "CRIT" : "WARN";
        console.log(`${tag} [${f.rule}] ${f.file}: ${f.message}`);
      }
      if (report.ok) {
        console.log(
          `OK: scanned ${report.filesScanned} file(s), 0 critical findings.`
        );
        return 0;
      }
      console.error(
        `FAIL: critical security findings detected across ${report.filesScanned} file(s).`
      );
      return 1;
    }

    if (command === "verify") {
      const opts = parseFlags(rest);
      const targets = resolveTargetList(opts.target);
      const entries = verifyInstalledSkills(targets, opts.scope);
      if (opts.json) {
        console.log(JSON.stringify(entries, null, 2));
      } else if (entries.length === 0) {
        console.log("No locked swarm-skills installations found for target.");
      } else {
        for (const e of entries) {
          console.log(`${e.status.padEnd(10)} ${e.skill.padEnd(24)} (${e.target})`);
        }
      }
      const hasDrift = entries.some((e) => e.status !== "ok");
      return hasDrift ? 1 : 0;
    }

    if (command === "add" || command === "install") {
      const opts = parseFlags(rest);
      const registry = loadSkillsRegistry();
      const selected =
        opts.all || opts.positional.includes("all")
          ? registry
          : opts.category && opts.positional.length === 0
            ? registry.filter((s) => s.category.toLowerCase() === opts.category)
            : opts.positional.map((name) => {
                const found = registry.find((s) => s.name === name);
                if (!found) {
                  throw new Error(
                    `Unknown skill '${name}'. Run 'swarm-skills list' to view available skills.`
                  );
                }
                return found;
              });

      if (selected.length === 0) {
        console.error("Specify one or more skill names, --category <cat>, or --all.");
        return 1;
      }

      const targets = resolveTargetList(opts.target);
      const actions = installSkills(selected, targets, {
        scope: opts.scope,
        force: opts.force,
        dryRun: opts.dryRun,
      });

      if (opts.json) {
        console.log(JSON.stringify(actions, null, 2));
      } else {
        for (const act of actions) {
          console.log(`${act.status.padEnd(10)} ${act.skill.padEnd(24)} -> ${act.destination}`);
        }
      }
      return 0;
    }

    if (command === "remove" || command === "rm") {
      const opts = parseFlags(rest);
      const registry = loadSkillsRegistry();
      const names =
        opts.all || opts.positional.includes("all")
          ? registry.map((s) => s.name)
          : opts.positional;

      if (names.length === 0) {
        console.error("Specify one or more skill names to remove, or pass --all.");
        return 1;
      }

      const targets = resolveTargetList(opts.target);
      const actions = removeSkills(names, targets, {
        scope: opts.scope,
        dryRun: opts.dryRun,
      });

      if (opts.json) {
        console.log(JSON.stringify(actions, null, 2));
      } else {
        for (const act of actions) {
          console.log(`${act.status.padEnd(10)} ${act.skill.padEnd(24)} -> ${act.destination}`);
        }
      }
      return 0;
    }

    console.error(`Unknown command '${command}'. Run 'swarm-skills --help'.`);
    return 1;
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    return 1;
  }
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("cli.js") || process.argv[1].endsWith("swarm-skills"));

if (isDirectRun) {
  process.exitCode = runCli(process.argv.slice(2));
}
