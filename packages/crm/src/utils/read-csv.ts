import { parse } from 'papaparse';

import { toWords } from '@workspace/backend/words';

export interface CsvFile {
  name: string;
  columns: string[];
  rows: Record<string, string>[];
}

// Excel Does Not Always Write in UTF-8
function decode(buffer: ArrayBuffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

export async function readCsv(file: File): Promise<CsvFile> {
  const { data, meta } = parse<Record<string, string>>(decode(await file.arrayBuffer()), { header: true, skipEmptyLines: 'greedy', transformHeader: (header) => header.trim() });
  return { name: file.name, columns: (meta.fields ?? []).filter(Boolean), rows: data };
}

export interface ImportField {
  key: string;
  label: string;
  names: string[]; // Of Its Column in Other Tools, in English and Spanish
}

// Each Column Goes to One Field, the Exact Names First
export function matchColumns(fields: readonly ImportField[], columns: string[]) {
  const format = (text: string) =>
    toWords(text)
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  const matches: Record<string, string> = {};

  for (const isMatch of [(column: string, name: string) => column === name, (column: string, name: string) => ` ${column} `.includes(` ${name} `)]) {
    for (const { key, names } of fields) {
      const used = Object.values(matches);
      const column = !matches[key] && columns.find((column) => !used.includes(column) && names.some((name) => isMatch(format(column), name)));
      if (column) matches[key] = column;
    }
  }

  return matches;
}
