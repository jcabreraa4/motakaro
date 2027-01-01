export type ImportItem = Record<string, string | undefined> & { name: string };

// Records to Create
export function AgentsImport({ items }: { items: ImportItem[] }) {
  return (
    <ul className="max-h-64 divide-y overflow-y-auto rounded-md border">
      {items.map(({ name, surname, ...fields }, index) => (
        <li
          key={index}
          className="px-3 py-2"
        >
          <p className="truncate font-medium">{[name, surname].filter(Boolean).join(' ')}</p>
          <p className="truncate text-muted-foreground">{Object.values(fields).filter(Boolean).join(' · ')}</p>
        </li>
      ))}
    </ul>
  );
}
