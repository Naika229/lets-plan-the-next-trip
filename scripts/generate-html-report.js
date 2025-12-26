import fs from "fs";
import path from "path";

const REPORTS_DIR = "./reports";
const OUTPUT_FILE = "./reports/audit-report.html";

function readJsonFile(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return null;
  }
}

function generateHTML() {
  const routeMap = readJsonFile(path.join(REPORTS_DIR, "route-map.json"));
  const lighthouse = readJsonFile("./lighthouse-report.json");

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Audit Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: system-ui, sans-serif; background: #f5f5f5; padding: 2rem; }
    h1 { margin-bottom: 1.5rem; color: #333; }
    h2 { margin: 1.5rem 0 1rem; color: #555; border-bottom: 2px solid #ddd; padding-bottom: 0.5rem; }
    .card { background: white; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .score { display: inline-block; padding: 0.5rem 1rem; border-radius: 4px; font-weight: bold; margin: 0.25rem; }
    .score-good { background: #d4edda; color: #155724; }
    .score-ok { background: #fff3cd; color: #856404; }
    .score-bad { background: #f8d7da; color: #721c24; }
    ul { list-style: none; }
    li { padding: 0.5rem 0; border-bottom: 1px solid #eee; }
    .timestamp { color: #888; font-size: 0.875rem; }
  </style>
</head>
<body>
  <h1>Audit Report</h1>
  <p class="timestamp">Generated: ${new Date().toLocaleString()}</p>

  ${lighthouse ? `
  <h2>Lighthouse Scores</h2>
  <div class="card">
    ${Object.entries(lighthouse.categories || {}).map(([key, cat]) => {
      const score = Math.round(cat.score * 100);
      const cls = score >= 90 ? "score-good" : score >= 50 ? "score-ok" : "score-bad";
      return `<span class="score ${cls}">${cat.title}: ${score}</span>`;
    }).join("")}
  </div>
  ` : "<p>No Lighthouse report found. Run: node scripts/lighthouse-audit.js</p>"}

  ${routeMap ? `
  <h2>Route Map</h2>
  <div class="card">
    <p><strong>Generated:</strong> ${routeMap.generated || "N/A"}</p>
    <p><strong>Frontend Routes:</strong> ${routeMap.frontend?.length || 0}</p>
    <p><strong>API Endpoints:</strong> ${routeMap.api?.length || 0}</p>
  </div>
  ` : "<p>No route map found. Run: node scripts/route-map.js</p>"}

</body>
</html>
  `.trim();

  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_FILE, html);
  console.log(`📄 HTML report generated → ${OUTPUT_FILE}`);
}

generateHTML();
