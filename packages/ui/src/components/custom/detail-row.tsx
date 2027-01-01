interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

export function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex min-h-9 items-center text-sm">
      <span className="w-28 shrink-0 text-muted-foreground select-none">{label}</span>
      <div className="min-w-0 flex-1 text-base md:text-sm">{children}</div>
    </div>
  );
}
