// One Task or 3 Tasks
export function toPlural(name: string, count: number) {
  if (count === 1) return `1 ${name}`;
  return `${count} ${name.replace(/y$/, 'ie')}s`;
}
