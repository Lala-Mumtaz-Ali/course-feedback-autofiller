import { defineManifest } from "@crxjs/vite-plugin";

export default defineManifest({
  manifest_version: 3,
  name: "FAST Feedback Autofiller",
  description: "One-click fill for FAST/NUCES course-feedback forms.",
  version: "0.1.0",
  action: {
    default_popup: "src/popup/index.html",
    default_title: "FAST Feedback Autofiller",
    default_icon: {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png",
    },
  },
  icons: {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png",
  },
  permissions: ["storage", "activeTab"],
  host_permissions: ["https://flexstudent.nu.edu.pk/*"],
  content_scripts: [
    {
      matches: ["https://flexstudent.nu.edu.pk/*"],
      js: ["src/content/content.ts"],
      run_at: "document_idle",
    },
  ],
  options_page: "src/options/index.html",
});
