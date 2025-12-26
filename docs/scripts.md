# Scripts Reference

## Development

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `npm run dev` | Start development server |

## Audit Tools

| Script | Command | Description |
|--------|---------|-------------|
| `todo` | `npm run todo` | Generate TODO.md from audits |
| `route:tree` | `npm run route:tree` | Display project file structure |
| `lint` | `npm run lint` | Run ESLint on codebase |

## Manual Execution

```bash
node scripts/route-map.js         # Generate route map
node scripts/route-tree.js        # Display file tree
node scripts/generate-todo.js     # Generate TODO.md
node scripts/lighthouse-audit.js  # Run Lighthouse audit
node scripts/generate-html-report.js  # Generate HTML report
```
