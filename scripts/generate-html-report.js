import fs from "fs";

const lighthouse = JSON.parse(fs.readFileSync("lighthouse-report.json", "utf8"));
const bundle = fs.existsSync("stats.html")
  ? fs.readFileSync("stats.html", "utf8")
  : "<p>No bundle report found.</p>";

const html = `
<!DOCTYPE html>
<html>
<head>
  <title>Full Site Audit Report</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; background: #111; color: #eee; }
    h1, h2 { color: #4db8ff; }
    pre { background: #222; padding: 10px; border-radius: 6px; overflow-x: auto; }
    .score { font-size: 1.2rem; margin-bottom: 10px; }
  </style>
</head>
<body>
  <h1>Full Site Audit Report</h1>

  <h2>Lighthouse Scores</h2>
  <div class="score">Performance: ${lighthouse.categories.performance.score * 100}</div>
  <div class="score">Accessibility: ${lighthouse.categories.accessibility.score * 100}</div>
  <div class="score">Best Practices: ${lighthouse.categories["best-practices"].score * 100}</div>
  <div class="score">SEO: ${lighthouse.categories.seo.score * 100}</div>

  <h2>Bundle Analysis</h2>
  ${bundle}

  <h2>Lint Summary</h2>
  <pre>${fs.existsSync("lint-output.txt") ? fs.readFileSync("lint-output.txt", "utf8") : "No lint output found."}</pre>

  <h2>Route Map</h2>
  <pre>${fs.existsSync("route-map.txt") ? fs.readFileSync("route-map.txt", "utf8") : "No route map found."}</pre>

</body>
</html>
`;

fs.writeFileSync("audit-report.html", html);
console.log("📄 HTML audit report generated → audit-report.html");
