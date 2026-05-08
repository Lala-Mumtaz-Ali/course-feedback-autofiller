import { LIKERT_OPTIONS, type LikertOption } from "../shared/likert";
import type { FillRequest, FillResponse } from "../shared/messages";
import { getTemplates } from "../shared/storage";

const ALLOWED_HOST = "flexstudent.nu.edu.pk";

const buttonsEl = document.getElementById("buttons") as HTMLDivElement;
const fillTextEl = document.getElementById("fillText") as HTMLInputElement;
const statusEl = document.getElementById("status") as HTMLParagraphElement;
const openOptionsEl = document.getElementById(
  "openOptions",
) as HTMLAnchorElement;

void init();

async function init(): Promise<void> {
  renderButtons();
  await initFillTextCheckbox();

  openOptionsEl.addEventListener("click", (e) => {
    e.preventDefault();
    chrome.runtime.openOptionsPage();
  });
}

function renderButtons(): void {
  buttonsEl.innerHTML = "";
  for (const option of LIKERT_OPTIONS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = option;
    btn.addEventListener("click", () => void onPick(option));
    buttonsEl.appendChild(btn);
  }
}

async function initFillTextCheckbox(): Promise<void> {
  const templates = await getTemplates();
  const checkboxLabel = fillTextEl.closest("label.checkbox");

  if (templates.length === 0) {
    fillTextEl.checked = false;
    fillTextEl.disabled = true;
    checkboxLabel?.classList.add("disabled");
    if (checkboxLabel) {
      const span = checkboxLabel.querySelector("span");
      if (span) {
        span.textContent = "No templates saved — open settings to add some";
      }
    }
  } else {
    fillTextEl.checked = true;
    fillTextEl.disabled = false;
  }
}

async function onPick(option: LikertOption): Promise<void> {
  setStatus("", null);
  setButtonsDisabled(true);
  try {
    const tab = await getActiveTab();
    if (!tab?.id || !tab.url) {
      setStatus("Could not read the active tab.", "error");
      return;
    }
    if (!isAllowedUrl(tab.url)) {
      setStatus(
        `Open a feedback page on ${ALLOWED_HOST} first.`,
        "error",
      );
      return;
    }

    const request: FillRequest = {
      type: "FILL",
      option,
      fillText: fillTextEl.checked,
    };

    const response = (await chrome.tabs.sendMessage(
      tab.id,
      request,
    )) as FillResponse | undefined;

    if (!response) {
      setStatus(
        "No response from the page. Reload it and try again.",
        "error",
      );
      return;
    }

    if (response.ok) {
      const parts = [`${response.radiosFilled} radios filled`];
      if (response.radiosSkipped > 0) {
        parts.push(`${response.radiosSkipped} skipped`);
      }
      if (response.textAreasFilled > 0) {
        parts.push(`${response.textAreasFilled} text boxes filled`);
      }
      setStatus(parts.join(" · "), "success");
    } else if (response.reason === "no-radios-found") {
      setStatus("No feedback questions found on this page.", "error");
    } else {
      setStatus(response.message ?? "Something went wrong.", "error");
    }
  } catch (err) {
    setStatus(
      err instanceof Error ? err.message : "Unexpected error.",
      "error",
    );
  } finally {
    setButtonsDisabled(false);
  }
}

async function getActiveTab(): Promise<chrome.tabs.Tab | undefined> {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  return tab;
}

function isAllowedUrl(url: string): boolean {
  try {
    return new URL(url).hostname === ALLOWED_HOST;
  } catch {
    return false;
  }
}

function setButtonsDisabled(disabled: boolean): void {
  for (const btn of buttonsEl.querySelectorAll("button")) {
    (btn as HTMLButtonElement).disabled = disabled;
  }
}

function setStatus(text: string, kind: "success" | "error" | null): void {
  statusEl.textContent = text;
  statusEl.classList.remove("success", "error");
  if (kind) statusEl.classList.add(kind);
}
