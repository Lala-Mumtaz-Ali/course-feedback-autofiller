import { getTemplates, setTemplates, type Template } from "../shared/storage";

const templatesEl = document.getElementById("templates") as HTMLDivElement;
const addEl = document.getElementById("addTemplate") as HTMLButtonElement;
const saveEl = document.getElementById("save") as HTMLButtonElement;
const statusEl = document.getElementById("status") as HTMLSpanElement;

const SUGGESTED_KEYWORDS = [
  "Course Content",
  "Assignment",
  "Quizzes",
  "Instructor",
  "Learning Material",
  "Lab",
];

void init();

async function init(): Promise<void> {
  const stored = await getTemplates();
  if (stored.length === 0) {
    addRow({ keyword: "", text: "" });
  } else {
    for (const template of stored) addRow(template);
  }

  addEl.addEventListener("click", () => {
    addRow({ keyword: "", text: "" });
    setStatus("", null);
  });

  saveEl.addEventListener("click", () => void onSave());
}

function addRow(template: Template): void {
  const row = document.createElement("div");
  row.className = "template";

  const keywordLabel = document.createElement("label");
  keywordLabel.append("Label contains");
  const keywordInput = document.createElement("input");
  keywordInput.type = "text";
  keywordInput.placeholder = pickPlaceholder();
  keywordInput.value = template.keyword;
  keywordInput.dataset.field = "keyword";
  keywordLabel.appendChild(keywordInput);

  const textLabel = document.createElement("label");
  textLabel.append("Text to fill");
  const textInput = document.createElement("textarea");
  textInput.placeholder = "What to write into the matching text box…";
  textInput.value = template.text;
  textInput.dataset.field = "text";
  textLabel.appendChild(textInput);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "remove";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => {
    row.remove();
    setStatus("", null);
  });

  row.append(keywordLabel, textLabel, removeBtn);
  templatesEl.appendChild(row);
}

function pickPlaceholder(): string {
  const used = new Set(
    Array.from(
      templatesEl.querySelectorAll<HTMLInputElement>(
        'input[data-field="keyword"]',
      ),
    ).map((el) => el.value.trim()),
  );
  const unused = SUGGESTED_KEYWORDS.find((k) => !used.has(k));
  return unused ?? "e.g. Course Content";
}

async function onSave(): Promise<void> {
  const rows = Array.from(templatesEl.querySelectorAll(".template"));
  const collected: Template[] = [];

  for (const row of rows) {
    const keywordEl = row.querySelector<HTMLInputElement>(
      'input[data-field="keyword"]',
    );
    const textEl = row.querySelector<HTMLTextAreaElement>(
      'textarea[data-field="text"]',
    );
    const keyword = keywordEl?.value.trim() ?? "";
    const text = textEl?.value.trim() ?? "";
    if (keyword.length > 0 && text.length > 0) {
      collected.push({ keyword, text });
    }
  }

  try {
    await setTemplates(collected);
    setStatus(
      collected.length === 0
        ? "Saved (no templates — text boxes will be skipped)."
        : `Saved ${collected.length} template${collected.length === 1 ? "" : "s"}.`,
      "success",
    );
  } catch (err) {
    setStatus(
      err instanceof Error ? `Save failed: ${err.message}` : "Save failed.",
      "error",
    );
  }
}

function setStatus(text: string, kind: "success" | "error" | null): void {
  statusEl.textContent = text;
  statusEl.classList.remove("success", "error");
  if (kind) statusEl.classList.add(kind);
}
