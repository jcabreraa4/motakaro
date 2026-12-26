interface TitledSectionProps {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function TitledSection({ title, action, children }: TitledSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center justify-between">
        <h2 className="font-medium select-none">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
