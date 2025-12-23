# Scripts

## i18n Translation Key Diff Report

The `i18n-diff.ts` script automatically scans the entire codebase and generates a translation key diff report.

### What It Detects

1. **Missing Keys** - Translation keys used in code but not defined in translation files
2. **Unused Keys** - Keys defined in translation files but never used in code
3. **Hardcoded Strings** - Potential text that should be converted to translation keys
4. **EN-only Keys** - Keys present in English but missing in Spanish
5. **ES-only Keys** - Keys present in Spanish but missing in English

### Running the Script

```bash
# Option 1: Using npx directly
npx tsx scripts/i18n-diff.ts

# Option 2: Using the shell wrapper
./scripts/i18n-diff.sh

# Option 3: Using bash
bash scripts/i18n-diff.sh
```

### Output

The script generates two report files in the `reports/` directory:

- `i18n-diff-report.json` - Machine-readable JSON format
- `i18n-diff-report.md` - Human-readable Markdown summary

### Configuration

The script is configured to:

- Scan: `client/src/`, `server/`, `shared/`
- File types: `.js`, `.jsx`, `.ts`, `.tsx`
- Translation files: `client/src/translations/en.json`, `client/src/translations/es.json`

Ignored:
- `node_modules/`
- Test files (`.test.`, `.spec.`)
- Type definition files (`.d.ts`)
- Build directories (`dist/`, `build/`)

### Exit Codes

- `0` - All translations are in sync
- `1` - Translation issues detected (missing keys, EN-only, or ES-only)

### Example Output

```
============================================================
SUMMARY
============================================================
Total EN Keys:       798
Total ES Keys:       798
Used Keys in Code:   566
Missing Keys:        204
Unused Keys:         436
Hardcoded Strings:   100
EN-only Keys:        0
ES-only Keys:        0
============================================================
```

### Integration with CI

Add to your CI pipeline to ensure translation parity:

```yaml
- name: Check Translations
  run: npx tsx scripts/i18n-diff.ts
```
