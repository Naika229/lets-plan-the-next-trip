import fs from "fs";
import path from "path";

const ROOT = "./client/src";

function scan(dir, prefix = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      scan(fullPath, `${prefix}/${entry.name}`);
    } else if (entry.isFile() && (entry.name.endsWith(".jsx") || entry.name.endsWith(".js") || entry.name.endsWith(".tsx") || entry.name.endsWith(".ts"))) {
      console.log(`ROUTE: ${prefix}/${entry.name}`);
    }
  }
}

console.log("🔍 ROUTE MAP");
console.log("------------");
scan(ROOT);
console.log("------------");
console.log("Route mapping complete.");
