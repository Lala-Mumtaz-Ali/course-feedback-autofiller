export type Template = {
  keyword: string;
  text: string;
};

const TEMPLATES_KEY = "templates";

export async function getTemplates(): Promise<Template[]> {
  const result = await chrome.storage.sync.get(TEMPLATES_KEY);
  const raw = result[TEMPLATES_KEY];
  if (!Array.isArray(raw)) return [];
  return raw.filter(isTemplate);
}

export async function setTemplates(templates: Template[]): Promise<void> {
  const cleaned = templates
    .map((t) => ({ keyword: t.keyword.trim(), text: t.text.trim() }))
    .filter((t) => t.keyword.length > 0 && t.text.length > 0);
  await chrome.storage.sync.set({ [TEMPLATES_KEY]: cleaned });
}

function isTemplate(value: unknown): value is Template {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.keyword === "string" && typeof v.text === "string";
}
