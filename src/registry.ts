import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface SkillMeta {
  name: string;
  description: string;
  category: string;
  version: string;
  tags: string[];
  dirPath: string;
  skillFilePath: string;
}

export function resolveSkillsRoot(overrideRoot?: string): string {
  if (overrideRoot) return path.resolve(overrideRoot);
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidate = path.resolve(currentDir, "..", "skills");
  if (fs.existsSync(candidate)) return candidate;
  return path.resolve(process.cwd(), "skills");
}

export function parseFrontmatter(markdown: string): {
  attributes: Record<string, string | string[]>;
  body: string;
} {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { attributes: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) {
    return { attributes: {}, body: normalized };
  }

  const rawHeader = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const attributes: Record<string, string | string[]> = {};

  for (const rawLine of rawHeader.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const val = line.slice(colon + 1).trim();

    if (val.startsWith("[") && val.endsWith("]")) {
      const inner = val.slice(1, -1).trim();
      attributes[key] = inner
        ? inner.split(",").map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
        : [];
    } else {
      attributes[key] = val.replace(/^['"]|['"]$/g, "");
    }
  }

  return { attributes, body };
}

export function loadSkillsRegistry(skillsRoot?: string): SkillMeta[] {
  const root = resolveSkillsRoot(skillsRoot);
  if (!fs.existsSync(root)) return [];

  const entries = fs.readdirSync(root, { withFileTypes: true });
  const skills: SkillMeta[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const dirPath = path.join(root, entry.name);
    const skillFilePath = path.join(dirPath, "SKILL.md");
    if (!fs.existsSync(skillFilePath)) continue;

    const raw = fs.readFileSync(skillFilePath, "utf8");
    const { attributes } = parseFrontmatter(raw);

    const name = typeof attributes.name === "string" && attributes.name ? attributes.name : entry.name;
    const description =
      typeof attributes.description === "string" ? attributes.description : "";
    const category =
      typeof attributes.category === "string" && attributes.category
        ? attributes.category
        : "general";
    const version =
      typeof attributes.version === "string" && attributes.version ? attributes.version : "1.0.0";
    const tags = Array.isArray(attributes.tags) ? attributes.tags : [];

    skills.push({
      name,
      description,
      category,
      version,
      tags,
      dirPath,
      skillFilePath,
    });
  }

  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

export function findSkill(name: string, skillsRoot?: string): SkillMeta | undefined {
  const needle = name.trim().toLowerCase();
  return loadSkillsRegistry(skillsRoot).find((s) => s.name.toLowerCase() === needle);
}
