import type { LikertOption } from "../shared/likert";
import { isFillRequest } from "../shared/messages";
import type { FillResponse } from "../shared/messages";
import { getTemplates, type Template } from "../shared/storage";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!isFillRequest(message)) return undefined;

  void handleFill(message.option, message.fillText)
    .then((response) => sendResponse(response))
    .catch((err: unknown) => {
      sendResponse({
        ok: false,
        reason: "unknown",
        message: err instanceof Error ? err.message : String(err),
      } satisfies FillResponse);
    });

  return true;
});

async function handleFill(
  option: LikertOption,
  fillText: boolean,
): Promise<FillResponse> {
  const { filled, skipped, totalGroups } = fillRadios(option);

  if (totalGroups === 0) {
    return { ok: false, reason: "no-radios-found" };
  }

  let textAreasFilled = 0;
  if (fillText) {
    const templates = await getTemplates();
    if (templates.length > 0) {
      textAreasFilled = fillTextAreas(templates);
    }
  }

  return {
    ok: true,
    radiosFilled: filled,
    radiosSkipped: skipped,
    textAreasFilled,
  };
}

function fillRadios(option: LikertOption): {
  filled: number;
  skipped: number;
  totalGroups: number;
} {
  const target = normalize(option);
  const radios = Array.from(
    document.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
  );

  const groups = new Map<string, HTMLInputElement[]>();
  for (const radio of radios) {
    const key = radio.name || `__no_name__${radios.indexOf(radio)}`;
    const list = groups.get(key);
    if (list) list.push(radio);
    else groups.set(key, [radio]);
  }

  let filled = 0;
  let skipped = 0;
  for (const list of groups.values()) {
    const match = list.find((r) => normalize(getRadioLabel(r)) === target);
    if (match) {
      checkRadio(match);
      filled++;
    } else {
      skipped++;
    }
  }

  return { filled, skipped, totalGroups: groups.size };
}

function getRadioLabel(radio: HTMLInputElement): string {
  if (radio.id) {
    const explicit = document.querySelector<HTMLLabelElement>(
      `label[for="${cssEscape(radio.id)}"]`,
    );
    if (explicit) return explicit.textContent ?? "";
  }

  const wrapping = radio.closest("label");
  if (wrapping) {
    return Array.from(wrapping.childNodes)
      .filter((n) => n !== radio)
      .map((n) => n.textContent ?? "")
      .join(" ");
  }

  let sibling: ChildNode | null = radio.nextSibling;
  while (sibling) {
    if (sibling.nodeType === Node.TEXT_NODE) {
      const text = sibling.textContent ?? "";
      if (text.trim().length > 0) return text;
    } else if (sibling.nodeType === Node.ELEMENT_NODE) {
      const el = sibling as Element;
      if (el.tagName === "LABEL" || el.tagName === "SPAN") {
        return el.textContent ?? "";
      }
      const text = el.textContent ?? "";
      if (text.trim().length > 0) return text;
    }
    sibling = sibling.nextSibling;
  }

  return "";
}

function checkRadio(radio: HTMLInputElement): void {
  if (!radio.checked) {
    radio.checked = true;
  }
  radio.dispatchEvent(new Event("input", { bubbles: true }));
  radio.dispatchEvent(new Event("change", { bubbles: true }));
  try {
    radio.click();
  } catch {
    /* some frameworks may have prevented default; events above already fired */
  }
}

function fillTextAreas(templates: Template[]): number {
  const textareas = Array.from(document.querySelectorAll("textarea"));
  let filled = 0;

  for (const textarea of textareas) {
    const rawLabel = findTextAreaLabel(textarea);
    const label = normalize(rawLabel);
    console.debug(
      "[FAST Autofiller] textarea label:",
      JSON.stringify(rawLabel),
    );

    if (!label) continue;

    const match = templates.find((t) => label.includes(normalize(t.keyword)));
    if (!match) {
      console.debug(
        "[FAST Autofiller] no template matched label:",
        JSON.stringify(rawLabel),
      );
      continue;
    }

    setTextAreaValue(textarea, match.text);
    filled++;
  }

  return filled;
}

function findTextAreaLabel(textarea: HTMLTextAreaElement): string {
  // 1. <label for="id">
  if (textarea.id) {
    const explicit = document.querySelector<HTMLLabelElement>(
      `label[for="${cssEscape(textarea.id)}"]`,
    );
    const text = explicit?.textContent?.trim();
    if (text) return text;
  }

  // 2. Wrapping <label>
  const wrapping = textarea.closest("label");
  const wrapText = wrapping?.textContent?.trim();
  if (wrapText) return wrapText;

  // 3. aria-labelledby
  const labelledBy = textarea.getAttribute("aria-labelledby");
  if (labelledBy) {
    const parts: string[] = [];
    for (const id of labelledBy.split(/\s+/).filter(Boolean)) {
      const el = document.getElementById(id);
      const t = el?.textContent?.trim();
      if (t) parts.push(t);
    }
    if (parts.length > 0) return parts.join(" ");
  }

  // 4. aria-label
  const ariaLabel = textarea.getAttribute("aria-label")?.trim();
  if (ariaLabel) return ariaLabel;

  // 5. placeholder (some forms use this in lieu of a label)
  const placeholder = textarea.placeholder?.trim();

  // 6. Walk up ancestors. At each level, look at preceding siblings for the
  //    nearest element with non-trivial text content. This is independent of
  //    tag name — works whether the label is <h3>, <strong>, <p>, <span>, or
  //    a generic <div> with bold styling.
  let cursor: Element | null = textarea;
  for (let depth = 0; depth < 8 && cursor; depth++) {
    let sibling: Element | null = cursor.previousElementSibling;
    while (sibling) {
      const text = extractLabelText(sibling);
      if (text) return text;
      sibling = sibling.previousElementSibling;
    }
    cursor = cursor.parentElement;
  }

  return placeholder ?? "";
}

function extractLabelText(el: Element): string {
  // Don't treat form fields or buttons as labels.
  if (el.matches("input, textarea, select, button, form")) return "";

  // Strip any nested input/button/textarea text noise from the candidate.
  const clone = el.cloneNode(true) as Element;
  for (const noise of Array.from(
    clone.querySelectorAll("input, textarea, select, button, script, style"),
  )) {
    noise.remove();
  }

  const text = (clone.textContent ?? "").replace(/\s+/g, " ").trim();
  // A label is a short heading; reject empty strings and very long blocks
  // (e.g. an unrelated paragraph above the form).
  if (text.length === 0 || text.length > 300) return "";
  return text;
}

function setTextAreaValue(textarea: HTMLTextAreaElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )?.set;
  if (setter) setter.call(textarea, value);
  else textarea.value = value;

  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  textarea.dispatchEvent(new Event("change", { bubbles: true }));
}

function normalize(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

function cssEscape(value: string): string {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") {
    return CSS.escape(value);
  }
  return value.replace(/["\\]/g, "\\$&");
}
