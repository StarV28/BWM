import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Если файл вообще не использует глобальный jest — ничего не меняем.
  if (
    !/\bjest\.(fn|mock|spyOn|clearAllMocks|resetAllMocks|restoreAllMocks)\b/.test(
      content,
    )
  ) {
    return;
  }

  // Если jest уже импортирован — ничего не меняем.
  if (/import\s*\{\s*jest\s*\}\s*from\s*['"]@jest\/globals['"]/.test(content)) {
    return;
  }

  // Добавляем ESM-импорт Jest в начало файла.
  content = `import { jest } from '@jest/globals';\n\n${content}`;

  fs.writeFileSync(filePath, content);
  console.log(filePath);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.isFile() && fullPath.endsWith('.spec.ts')) {
      processFile(fullPath);
    }
  }
}

walk(SRC_DIR);
