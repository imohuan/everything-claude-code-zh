#!/usr/bin/env node

/**
 * 扫描指定相对路径下的 md/mdc 文档，
 * 过滤掉包含中文内容的文件，输出仅英文文件名（basename）。
 *
 * 用法:
 *   node .cursor-backup/scripts/list-english-doc-names.js <relativePath>
 */

const fs = require('fs/promises');
const path = require('path');

const CHINESE_REGEX = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const DOC_EXTENSIONS = new Set(['.md', '.mdc']);

async function collectDocFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectDocFiles(fullPath)));
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (DOC_EXTENSIONS.has(ext)) {
      files.push(fullPath);
    }
  }

  return files;
}

async function fileContainsChinese(filePath) {
  const content = await fs.readFile(filePath, 'utf8');
  return CHINESE_REGEX.test(content);
}

async function main() {
  const relativePath = process.argv[2];

  if (!relativePath) {
    console.error('Usage: node .cursor-backup/scripts/list-english-doc-names.js <relativePath>');
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), relativePath);

  let stat;
  try {
    stat = await fs.stat(targetDir);
  } catch {
    console.error(`Path not found: ${targetDir}`);
    process.exit(1);
  }

  if (!stat.isDirectory()) {
    console.error(`Not a directory: ${targetDir}`);
    process.exit(1);
  }

  const docFiles = await collectDocFiles(targetDir);

  for (const filePath of docFiles) {
    const hasChinese = await fileContainsChinese(filePath);
    if (!hasChinese) {
      process.stdout.write(`${path.basename(filePath)}\n`);
    }
  }
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});