import fs from "fs";

function safeRead(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
}

const lint = safeRead("lint-output.txt");
const routes = safeRead("route-map.txt");
const lighthouse = safeRead("lighthouse-report.json");
const bundle = safeRead("stats.html");

let todo = "# 🚧 Auto‑Generated TODO List\n\n";

// LINT ISSUES
todo += "## 🔧 Code Issues (from ESLint)\n";
todo += lint ? "```\n" + lint + "\n```\n" : "No lint issues found.\n";

// ROUTES
todo += "\n## 🌐 Routes Detected\n";
todo += routes ? "```\n" + routes + "\n```\n" : "No routes found.\n";

// LIGHTHOUSE
if (lighthouse) {
  const lhr = JSON.parse(lighthouse);
  todo += "\n## 📊 Lighthouse Priorities\n";
  todo += `- Performance: ${lhr.categories.performance.score * 100}\n`;
  todo += `- Accessibility: ${lhr.categories.accessibility.score * 100}\n`;
  todo += `- Best Practices: ${lhr.categories["best-practices"].score * 100}\n`;
  todo += `- SEO: ${lhr.categories.seo.score * 100}\n`;
}

// BUNDLE
todo += "\n## 📦 Bundle Notes\n";
todo += bundle ? "Bundle stats available in stats.html\n" : "No bundle stats found.\n";

fs.writeFileSync("TODO.md", todo);
console.log("📝 TODO.md generated.");
