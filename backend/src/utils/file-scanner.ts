import fs from 'fs';
import path from 'path';

export interface ScannedFile {
  path: string;
  name: string;
  size: number;
  content?: string;
}

export const scanDirectory = async (
  dirPath: string,
  baseDir: string = '',
): Promise<ScannedFile[]> => {
  const files = await fs.promises.readdir(dirPath, { withFileTypes: true });
  let results: ScannedFile[] = [];

  for (const file of files) {
    const fullPath = path.join(dirPath, file.name);
    const relativePath = path.join(baseDir, file.name);

    if (file.isDirectory()) {
      results = results.concat(await scanDirectory(fullPath, relativePath));
    } else {
      const stats = await fs.promises.stat(fullPath);
      const content = await fs.promises.readFile(fullPath, 'utf8');
      results.push({
        path: relativePath,
        name: file.name,
        size: stats.size,
        content,
      });
    }
  }

  return results;
};
