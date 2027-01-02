import type { Row } from '@workspace/records/workspace';

// Cards of the App in Telegram

function toTable(header: string[], rows: string[][]) {
  const toLine = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const escape = (cell: string) => cell.replace(/\s+/g, ' ').replace(/[\\|*_`~[\]<>#$]/g, '\\$&');
  return [toLine(header), toLine(header.map(() => '---')), ...rows.map((cells) => toLine(cells.map(escape)))].join('\n');
}

// From 2026-12-28 16:00 Mon
function toDay(date: string) {
  const [day, hour] = date.split(' ');
  const text = new Date(`${day}T00:00Z`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' });
  return hour ? `${text}, ${hour}` : text;
}

const toLabel = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Only the Columns with Data
export function recordsTable(records: Row[]) {
  const columns = {
    Name: records.map(({ name, email }) => String(name || email || 'Untitled')),
    Date: records.map(({ date }) => (date ? toDay(date) : '')),
    Status: records.map(({ status }) => (status ? toLabel(String(status)) : ''))
  };
  const filled = Object.entries(columns).filter(([, cells]) => cells.some(Boolean));
  return toTable(
    filled.map(([name]) => name),
    records.map((_, index) => filled.map(([, cells]) => cells[index]!))
  );
}

interface Analytics {
  value: number | string;
  winRate: string;
  cycle: string;
  velocity: string;
}

export function analyticsTable({ value, winRate, cycle, velocity }: Analytics) {
  const rows = { 'Pipeline Value': value, 'Win Rate': winRate, 'Sales Cycle': cycle, 'Pipeline Velocity': velocity };
  return toTable(
    ['Analytics', ''],
    Object.entries(rows).map(([name, cell]) => [name, String(cell)])
  );
}
