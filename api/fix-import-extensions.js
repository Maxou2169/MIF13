import fs from 'fs';
import path from 'path';

const DIST_DIR = path.resolve('./dist');
const EXTENSIONS = ['.js', '.ts', '.mjs', '.cjs']; // exclude these from update

function fixImportsInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');

  const updated = content.replace(
    /((?:import|export)\s.+?from\s+['"])(\.{1,2}\/[^'"]+)(['"])/g,
    (match, start, importPath, end) => {
      const hasExtension = EXTENSIONS.some(ext => importPath.endsWith(ext));
      return hasExtension ? match : `${start}${importPath}.js${end}`;
    }
  );

  if (content !== updated) {
    fs.writeFileSync(filePath, updated, 'utf8');
    console.log(`🛠️ Fixed imports in: ${filePath}`);
  }
}

function walkDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      fixImportsInFile(fullPath);
    }
  }
}

walkDir(DIST_DIR);