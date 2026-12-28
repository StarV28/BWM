import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const updated = content.replace(
    /(from\s+['"])(\.\.?\/[^'"]+?)(['"])/g,
    (match, prefix, importPath, quote) => {
      if (
        importPath.endsWith('.js') ||
        importPath.endsWith('.json') ||
        importPath.includes('?')
      ) {
        return match;
      }

      return `${prefix}${importPath}.js${quote}`;
    },
  );

  if (updated !== content) {
    fs.writeFileSync(filePath, updated);
    console.log(filePath);
  }
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath);
    } else if (entry.isFile() && fullPath.endsWith('.ts')) {
      processFile(fullPath);
    }
  }
}

walk(SRC_DIR);
