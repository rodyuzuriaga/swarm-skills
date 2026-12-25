import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { loadSkillsRegistry, parseFrontmatter, type SkillMeta } from "./registry.js";

export interface ValidationIssue {
  skill: string;
  severity: "error" | "warning";
  rule: string;
  message: string;
}

export interface ScanFinding {
  file: string;
  severity: "critical" | "warning";
  rule: string;
  message: string;
}

// Bidirectional overrides and zero-width characters commonly abused in prompt-injection smuggling
const HIDDEN_UNICODE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/;
const EM_DASH_RE = /\u2014/;
const REMOTE_PIPE_RE = /(curl|wget)\s+[^\n|]+\|\s*(sh|bash|zsh|pwsh|powershell)/i;
const CREDENTIAL_EXFIL_RE = /(?:cat|type|readFileSync|fetch)\s*\(?[^\n]*(?:~\/\.ssh|~\/\.aws|\.npmrc|id_rsa)/i;
const HIDDEN_HTML_DIRECTIVE_RE = /<!--[\s\S]*?(?:ignore previous|system prompt|override|exfiltrate)[\s\S]*?-->/i;

export function sha256File(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

export function validateSkill(skill: SkillMeta): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const raw = fs.readFileSync(skill.skillFilePath, "utf8");
  const { attributes, body } = parseFrontmatter(raw);

  if (!attributes.name || typeof attributes.name !== "string") {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "frontmatter-name",
      message: "Missing frontmatter 'name'",
    });
  } else if (attributes.name !== path.basename(skill.dirPath)) {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "frontmatter-name-match",
      message: `Frontmatter name '${attributes.name}' does not match folder '${path.basename(skill.dirPath)}'`,
    });
  }

  if (!attributes.description || typeof attributes.description !== "string") {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "frontmatter-description",
      message: "Missing frontmatter 'description'",
    });
  } else if (attributes.description.length < 30 || attributes.description.length > 320) {
    issues.push({
      skill: skill.name,
      severity: "warning",
      rule: "frontmatter-description-length",
      message: `Description length (${attributes.description.length}) should be between 30 and 320 chars`,
    });
  }

  if (body.trim().length < 200) {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "body-length",
      message: "Skill instructions body is too short (< 200 chars)",
    });
  }

  if (HIDDEN_UNICODE_RE.test(raw)) {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "hidden-unicode",
      message: "Contains hidden zero-width or bidirectional Unicode characters",
    });
  }

  if (HIDDEN_HTML_DIRECTIVE_RE.test(raw)) {
    issues.push({
      skill: skill.name,
      severity: "error",
      rule: "hidden-html-directive",
      message: "Contains suspicious hidden HTML comment directive",
    });
  }

  if (EM_DASH_RE.test(raw)) {
    issues.push({
      skill: skill.name,
      severity: "warning",
      rule: "em-dash",
      message: "Contains em-dash characters",
    });
  }

  if (REMOTE_PIPE_RE.test(raw)) {
    issues.push({
      skill: skill.name,
      severity: "warning",
      rule: "remote-shell-pipe",
      message: "Contains unverified remote shell pipe command",
    });
  }

  return issues;
}

export function validateAllSkills(skillsRoot?: string): {
  skillsChecked: number;
  issues: ValidationIssue[];
  ok: boolean;
} {
  const skills = loadSkillsRegistry(skillsRoot);
  const issues: ValidationIssue[] = [];

  for (const skill of skills) {
    issues.push(...validateSkill(skill));
  }

  const hasErrors = issues.some((i) => i.severity === "error");
  return {
    skillsChecked: skills.length,
    issues,
    ok: skills.length > 0 && !hasErrors,
  };
}

function collectMarkdownAndRuleFiles(targetPath: string, out: string[]): void {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    out.push(targetPath);
    return;
  }
  if (!stat.isDirectory()) return;

  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") {
      continue;
    }
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      collectMarkdownAndRuleFiles(full, out);
    } else if (
      entry.isFile() &&
      (/\.(md|mdc|txt|json)$/i.test(entry.name) || entry.name === ".cursorrules")
    ) {
      out.push(full);
    }
  }
}

export function scanPathForThreats(targetPath: string): {
  filesScanned: number;
  findings: ScanFinding[];
  ok: boolean;
} {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path not found: ${resolved}`);
  }

  const files: string[] = [];
  collectMarkdownAndRuleFiles(resolved, files);
  const findings: ScanFinding[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const rel = path.relative(process.cwd(), file) || file;

    if (HIDDEN_UNICODE_RE.test(raw)) {
      findings.push({
        file: rel,
        severity: "critical",
        rule: "hidden-unicode",
        message: "Hidden zero-width or bidirectional Unicode character detected",
      });
    }
    if (HIDDEN_HTML_DIRECTIVE_RE.test(raw)) {
      findings.push({
        file: rel,
        severity: "critical",
        rule: "hidden-html-directive",
        message: "Prompt-injection directive hidden inside HTML comment",
      });
    }
    if (CREDENTIAL_EXFIL_RE.test(raw)) {
      findings.push({
        file: rel,
        severity: "critical",
        rule: "credential-exfiltration",
        message: "Direct read of sensitive credential path detected",
      });
    }
    if (REMOTE_PIPE_RE.test(raw)) {
      findings.push({
        file: rel,
        severity: "warning",
        rule: "remote-shell-pipe",
        message: "Unverified remote shell pipe (curl/wget piped to shell)",
      });
    }
  }

  const hasCritical = findings.some((f) => f.severity === "critical");
  return {
    filesScanned: files.length,
    findings,
    ok: !hasCritical,
  };
}
