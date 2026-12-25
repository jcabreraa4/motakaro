export function AgentsWave({ levels }: { levels: number[] }) {
  return (
    <div
      aria-hidden
      className="flex h-8 min-w-0 flex-1 items-center justify-end gap-1 overflow-hidden"
    >
      {levels.map((level, index) => (
        <span
          key={index}
          className="min-h-0.5 w-0.5 shrink-0 rounded-full bg-muted-foreground"
          style={{ height: `${Math.min(Math.sqrt(level) * 200, 100)}%` }}
        />
      ))}
    </div>
  );
}
