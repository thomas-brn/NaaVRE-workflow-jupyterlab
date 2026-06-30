// Minimal CSV parser for the in-lab viz renderers.
//
// Handles quoted fields (with embedded commas, quotes and newlines) and trims a
// trailing blank line. Good enough for the tabular outputs declared by FDO
// writer blocks; not a full RFC-4180 implementation.

export interface ITable {
  columns: string[];
  rows: string[][];
}

export function parseCsv(text: string): ITable {
  const records: string[][] = [];
  let field = '';
  let record: string[] = [];
  let inQuotes = false;

  const pushField = () => {
    record.push(field);
    field = '';
  };
  const pushRecord = () => {
    pushField();
    records.push(record);
    record = [];
  };

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      pushField();
    } else if (c === '\n') {
      pushRecord();
    } else if (c === '\r') {
      // swallow; the following \n (if any) ends the record
    } else {
      field += c;
    }
  }
  // Flush the final field/record unless the input ended on a record boundary.
  if (field !== '' || record.length > 0) {
    pushRecord();
  }

  if (records.length === 0) {
    return { columns: [], rows: [] };
  }
  const [header, ...rows] = records;
  return { columns: header, rows };
}

/** Parse a string as a finite number, or return null. */
export function toNumber(value: string): number | null {
  if (value === undefined || value.trim() === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** Index of a column by name, or -1. Case-sensitive then case-insensitive. */
export function columnIndex(columns: string[], name: string): number {
  const exact = columns.indexOf(name);
  if (exact !== -1) {
    return exact;
  }
  const lower = name.toLowerCase();
  return columns.findIndex(c => c.toLowerCase() === lower);
}
