import AdmZip from 'adm-zip';
import path from 'path';
import fs from 'fs';
import { logger } from './logger';

export interface ExtractedFile {
  path: string;
  name: string;
  content: string | null;
  size: number;
}

export const extractZip = async (zipPath: string, extractTo: string): Promise<ExtractedFile[]> => {
  try {
    const zip = new AdmZip(zipPath);
    const zipEntries = zip.getEntries();
    const files: ExtractedFile[] = [];

    zipEntries.forEach((entry) => {
      if (!entry.isDirectory) {
        const content = entry.getData().toString('utf8');
        files.push({
          path: entry.entryName,
          name: path.basename(entry.entryName),
          content: content,
          size: entry.header.size,
        });
      }
    });

    return files;
  } catch (error) {
    logger.error('Failed to extract ZIP:', error);
    throw error;
  }
};
