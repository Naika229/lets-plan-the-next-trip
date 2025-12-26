import fs from "fs";
import path from "path";

const ROOT = "./src";

function buildTree(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  return entries.map(entry => {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return {
        name: entry.name + "/",
        children: buildTree(fullPath)
      };
    }

    if (entry.isFile() && (entry.name.endsWith(".js") || entry.name.endsWith(".jsx"))) {
      return { name: entry.name };
    }

    return null;
  }).filter(Boolean);
}

function printTree(nodes, prefix = "") {
  nodes.forEach((node, index) => {
    const isLast = index === nodes.length - 1;
    const connector = isLast ? "└── " : "├── ";

    console.log(prefix + connector + node.name);

    if (node.children) {
      const nextPrefix = prefix + (isLast ? "    " : "│   ");
      printTree(node.children, nextPrefix);
    }
  });
}

console.log("🌲 ROUTE TREE DIAGRAM");
console.log("----------------------");

const tree = buildTree(ROOT);
printTree(tree);

console.log("----------------------");
console.log("Route tree generated.");
