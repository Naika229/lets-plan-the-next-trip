import fs from "fs";
import path from "path";

const ROOT = "./client/src";

function scan(dir, prefix = "", isLast = true) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const filtered = entries.filter(e => 
    e.isDirectory() || 
    e.name.endsWith(".jsx") || 
    e.name.endsWith(".js") || 
    e.name.endsWith(".tsx") || 
    e.name.endsWith(".ts")
  );

  filtered.forEach((entry, index) => {
    const fullPath = path.join(dir, entry.name);
    const isLastItem = index === filtered.length - 1;
    const connector = isLastItem ? "└── " : "├── ";
    const extension = isLastItem ? "    " : "│   ";

    console.log(`${prefix}${connector}${entry.name}`);

    if (entry.isDirectory()) {
      scan(fullPath, prefix + extension, isLastItem);
    }
  });
}

console.log("🌳 ROUTE TREE");
console.log("─────────────");
console.log(ROOT);
scan(ROOT);
console.log("─────────────");
console.log("Route tree complete.");
