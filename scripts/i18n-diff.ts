#!/usr/bin/env npx tsx
/**
 * i18n Translation Key Diff Report Generator
 * 
 * Scans the codebase for t("...") usages and compares against translation files.
 * Generates reports identifying missing, unused, and mismatched translation keys.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface TranslationReport {
  timestamp: string;
  summary: {
    totalKeysEN: number;
    totalKeysES: number;
    usedKeys: number;
    missingKeys: number;
    unusedKeys: number;
    hardcodedStrings: number;
    enOnlyKeys: number;
    esOnlyKeys: number;
  };
  missingKeys: string[];
  unusedKeys: string[];
  hardcodedStrings: HardcodedString[];
  enOnlyKeys: string[];
  esOnlyKeys: string[];
}

interface HardcodedString {
  file: string;
  line: number;
  text: string;
  context: string;
}

const CONFIG = {
  translationPaths: {
    en: path.resolve(__dirname, '../client/src/translations/en.json'),
    es: path.resolve(__dirname, '../client/src/translations/es.json'),
  },
  scanDirs: [
    path.resolve(__dirname, '../client/src'),
    path.resolve(__dirname, '../server'),
    path.resolve(__dirname, '../shared'),
  ],
  extensions: ['.js', '.jsx', '.ts', '.tsx'],
  ignoreDirs: ['node_modules', 'dist', 'build', '.git', 'tests', '__tests__', 'test', 'coverage'],
  ignoreFiles: ['.test.', '.spec.', '.d.ts', 'i18n-diff'],
  outputDir: path.resolve(__dirname, '../reports'),
};

function flattenObject(obj: Record<string, any>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  
  for (const key of Object.keys(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      Object.assign(result, flattenObject(obj[key], newKey));
    } else {
      result[newKey] = String(obj[key]);
    }
  }
  
  return result;
}

function loadTranslations(filePath: string): Record<string, string> {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(content);
    return flattenObject(json);
  } catch (error) {
    console.error(`Failed to load translations from ${filePath}:`, error);
    return {};
  }
}

function getAllFiles(dir: string): string[] {
  const files: string[] = [];
  
  if (!fs.existsSync(dir)) {
    return files;
  }
  
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      if (!CONFIG.ignoreDirs.includes(entry.name)) {
        files.push(...getAllFiles(fullPath));
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      const shouldIgnore = CONFIG.ignoreFiles.some(pattern => entry.name.includes(pattern));
      
      if (CONFIG.extensions.includes(ext) && !shouldIgnore) {
        files.push(fullPath);
      }
    }
  }
  
  return files;
}

function isValidTranslationKey(key: string): boolean {
  if (key.length < 2 || key.length > 100) return false;
  if (key.startsWith('/')) return false;
  if (key.startsWith('.')) return false;
  if (key.startsWith(':')) return false;
  if (key.includes('://')) return false;
  if (key.includes('http')) return false;
  if (key.includes('api/')) return false;
  if (/^[^a-zA-Z]/.test(key)) return false;
  if (!/^[a-zA-Z][a-zA-Z0-9._-]*$/.test(key)) return false;
  if (!key.includes('.')) return false;
  
  return true;
}

function extractTranslationKeys(content: string): Set<string> {
  const keys = new Set<string>();
  
  const patterns = [
    /(?<!\w)t\(\s*["'`]([^"'`]+)["'`]\s*\)/g,
    /(?<!\w)t\(\s*["'`]([^"'`]+)["'`]\s*,/g,
    /\{t\(\s*["'`]([^"'`]+)["'`]\s*\)\}/g,
  ];
  
  const lines = content.split('\n');
  let inMultilineComment = false;
  const filteredLines: string[] = [];
  
  for (const line of lines) {
    let processedLine = line;
    
    if (inMultilineComment) {
      const endIndex = processedLine.indexOf('*/');
      if (endIndex !== -1) {
        processedLine = processedLine.substring(endIndex + 2);
        inMultilineComment = false;
      } else {
        continue;
      }
    }
    
    const startIndex = processedLine.indexOf('/*');
    if (startIndex !== -1) {
      const endIndex = processedLine.indexOf('*/', startIndex);
      if (endIndex !== -1) {
        processedLine = processedLine.substring(0, startIndex) + processedLine.substring(endIndex + 2);
      } else {
        processedLine = processedLine.substring(0, startIndex);
        inMultilineComment = true;
      }
    }
    
    const singleLineCommentIndex = processedLine.indexOf('//');
    if (singleLineCommentIndex !== -1) {
      processedLine = processedLine.substring(0, singleLineCommentIndex);
    }
    
    filteredLines.push(processedLine);
  }
  
  const filteredContent = filteredLines.join('\n');
  
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(filteredContent)) !== null) {
      const key = match[1];
      if (key && !key.includes('${') && isValidTranslationKey(key)) {
        keys.add(key);
      }
    }
  }
  
  return keys;
}

function findHardcodedStrings(content: string, filePath: string): HardcodedString[] {
  const hardcoded: HardcodedString[] = [];
  const lines = content.split('\n');
  
  const uiTextPatterns = [
    />\s*([A-Z][a-z]+(?:\s+[A-Za-z]+){1,5})\s*</g,
    /placeholder\s*=\s*["']([^"']{10,})["']/g,
    /title\s*=\s*["']([^"']{10,})["']/g,
    /label\s*=\s*["']([^"']{10,})["']/g,
    /alt\s*=\s*["']([^"']{10,})["']/g,
    /aria-label\s*=\s*["']([^"']{10,})["']/g,
  ];
  
  const ignorePatterns = [
    /^https?:\/\//,
    /^[a-z-]+$/,
    /^[A-Z_]+$/,
    /^\d+$/,
    /^#[0-9a-fA-F]+$/,
    /^\.[a-z]+$/,
    /^@/,
    /^data-/,
    /className/,
    /^[a-z]+\.[a-z]+/,
  ];
  
  for (let lineNum = 0; lineNum < lines.length; lineNum++) {
    const line = lines[lineNum];
    
    if (line.includes('//') || line.includes('/*') || line.includes('*')) {
      continue;
    }
    
    for (const pattern of uiTextPatterns) {
      let match;
      pattern.lastIndex = 0;
      
      while ((match = pattern.exec(line)) !== null) {
        const text = match[1];
        
        const shouldIgnore = ignorePatterns.some(p => p.test(text));
        if (shouldIgnore) continue;
        
        if (text.length < 5 || text.length > 100) continue;
        
        if (/[A-Z][a-z]/.test(text) && /\s/.test(text)) {
          hardcoded.push({
            file: path.relative(process.cwd(), filePath),
            line: lineNum + 1,
            text: text.trim(),
            context: line.trim().substring(0, 100),
          });
        }
      }
    }
  }
  
  return hardcoded;
}

function generateReport(): TranslationReport {
  console.log('Loading translation files...');
  const enTranslations = loadTranslations(CONFIG.translationPaths.en);
  const esTranslations = loadTranslations(CONFIG.translationPaths.es);
  
  const enKeys = new Set(Object.keys(enTranslations));
  const esKeys = new Set(Object.keys(esTranslations));
  
  console.log(`EN keys: ${enKeys.size}, ES keys: ${esKeys.size}`);
  
  console.log('Scanning codebase for translation usages...');
  const usedKeys = new Set<string>();
  const allHardcoded: HardcodedString[] = [];
  
  for (const dir of CONFIG.scanDirs) {
    const files = getAllFiles(dir);
    console.log(`Scanning ${files.length} files in ${path.basename(dir)}/...`);
    
    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        const keys = extractTranslationKeys(content);
        keys.forEach(key => usedKeys.add(key));
        
        const hardcoded = findHardcodedStrings(content, file);
        allHardcoded.push(...hardcoded);
      } catch (error) {
        console.warn(`Warning: Could not read ${file}`);
      }
    }
  }
  
  console.log(`Found ${usedKeys.size} unique translation key usages`);
  
  const missingKeys = Array.from(usedKeys).filter(key => !enKeys.has(key) && !esKeys.has(key)).sort();
  const unusedKeys = Array.from(enKeys).filter(key => !usedKeys.has(key)).sort();
  const enOnlyKeys = Array.from(enKeys).filter(key => !esKeys.has(key)).sort();
  const esOnlyKeys = Array.from(esKeys).filter(key => !enKeys.has(key)).sort();
  
  const uniqueHardcoded = allHardcoded.filter((item, index, self) =>
    index === self.findIndex(t => t.text === item.text && t.file === item.file)
  ).slice(0, 100);
  
  return {
    timestamp: new Date().toISOString(),
    summary: {
      totalKeysEN: enKeys.size,
      totalKeysES: esKeys.size,
      usedKeys: usedKeys.size,
      missingKeys: missingKeys.length,
      unusedKeys: unusedKeys.length,
      hardcodedStrings: uniqueHardcoded.length,
      enOnlyKeys: enOnlyKeys.length,
      esOnlyKeys: esOnlyKeys.length,
    },
    missingKeys,
    unusedKeys,
    hardcodedStrings: uniqueHardcoded,
    enOnlyKeys,
    esOnlyKeys,
  };
}

function generateMarkdown(report: TranslationReport): string {
  const lines: string[] = [
    '# i18n Translation Key Diff Report',
    '',
    `Generated: ${report.timestamp}`,
    '',
    '## Summary',
    '',
    '| Metric | Count |',
    '|--------|-------|',
    `| Total EN Keys | ${report.summary.totalKeysEN} |`,
    `| Total ES Keys | ${report.summary.totalKeysES} |`,
    `| Used Keys in Code | ${report.summary.usedKeys} |`,
    `| Missing Keys | ${report.summary.missingKeys} |`,
    `| Unused Keys | ${report.summary.unusedKeys} |`,
    `| Hardcoded Strings | ${report.summary.hardcodedStrings} |`,
    `| EN-only Keys | ${report.summary.enOnlyKeys} |`,
    `| ES-only Keys | ${report.summary.esOnlyKeys} |`,
    '',
  ];
  
  if (report.missingKeys.length > 0) {
    lines.push('## Missing Keys');
    lines.push('');
    lines.push('Keys used in code but not found in translation files:');
    lines.push('');
    lines.push('```');
    report.missingKeys.slice(0, 50).forEach(key => lines.push(key));
    if (report.missingKeys.length > 50) {
      lines.push(`... and ${report.missingKeys.length - 50} more`);
    }
    lines.push('```');
    lines.push('');
  }
  
  if (report.unusedKeys.length > 0) {
    lines.push('## Unused Keys');
    lines.push('');
    lines.push('Keys in translation files but not used in code:');
    lines.push('');
    lines.push('```');
    report.unusedKeys.slice(0, 50).forEach(key => lines.push(key));
    if (report.unusedKeys.length > 50) {
      lines.push(`... and ${report.unusedKeys.length - 50} more`);
    }
    lines.push('```');
    lines.push('');
  }
  
  if (report.enOnlyKeys.length > 0) {
    lines.push('## EN-only Keys');
    lines.push('');
    lines.push('Keys present in EN but missing in ES:');
    lines.push('');
    lines.push('```');
    report.enOnlyKeys.slice(0, 50).forEach(key => lines.push(key));
    if (report.enOnlyKeys.length > 50) {
      lines.push(`... and ${report.enOnlyKeys.length - 50} more`);
    }
    lines.push('```');
    lines.push('');
  }
  
  if (report.esOnlyKeys.length > 0) {
    lines.push('## ES-only Keys');
    lines.push('');
    lines.push('Keys present in ES but missing in EN:');
    lines.push('');
    lines.push('```');
    report.esOnlyKeys.slice(0, 50).forEach(key => lines.push(key));
    if (report.esOnlyKeys.length > 50) {
      lines.push(`... and ${report.esOnlyKeys.length - 50} more`);
    }
    lines.push('```');
    lines.push('');
  }
  
  if (report.hardcodedStrings.length > 0) {
    lines.push('## Hardcoded Strings');
    lines.push('');
    lines.push('Potential hardcoded text that should be converted to translation keys:');
    lines.push('');
    lines.push('| File | Line | Text |');
    lines.push('|------|------|------|');
    report.hardcodedStrings.slice(0, 30).forEach(item => {
      const escapedText = item.text.replace(/\|/g, '\\|').substring(0, 50);
      lines.push(`| ${item.file} | ${item.line} | ${escapedText} |`);
    });
    if (report.hardcodedStrings.length > 30) {
      lines.push('');
      lines.push(`*... and ${report.hardcodedStrings.length - 30} more*`);
    }
    lines.push('');
  }
  
  return lines.join('\n');
}

function main() {
  console.log('='.repeat(60));
  console.log('i18n Translation Key Diff Report Generator');
  console.log('='.repeat(60));
  console.log('');
  
  const report = generateReport();
  
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }
  
  const jsonPath = path.join(CONFIG.outputDir, 'i18n-diff-report.json');
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
  console.log(`\nJSON report saved to: ${jsonPath}`);
  
  const mdPath = path.join(CONFIG.outputDir, 'i18n-diff-report.md');
  fs.writeFileSync(mdPath, generateMarkdown(report));
  console.log(`Markdown report saved to: ${mdPath}`);
  
  console.log('\n' + '='.repeat(60));
  console.log('SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total EN Keys:       ${report.summary.totalKeysEN}`);
  console.log(`Total ES Keys:       ${report.summary.totalKeysES}`);
  console.log(`Used Keys in Code:   ${report.summary.usedKeys}`);
  console.log(`Missing Keys:        ${report.summary.missingKeys}`);
  console.log(`Unused Keys:         ${report.summary.unusedKeys}`);
  console.log(`Hardcoded Strings:   ${report.summary.hardcodedStrings}`);
  console.log(`EN-only Keys:        ${report.summary.enOnlyKeys}`);
  console.log(`ES-only Keys:        ${report.summary.esOnlyKeys}`);
  console.log('='.repeat(60));
  
  const hasIssues = report.summary.missingKeys > 0 || 
                    report.summary.enOnlyKeys > 0 || 
                    report.summary.esOnlyKeys > 0;
  
  if (hasIssues) {
    console.log('\nWARNING: Translation issues detected!');
    process.exit(1);
  } else {
    console.log('\nAll translations are in sync.');
    process.exit(0);
  }
}

main();
