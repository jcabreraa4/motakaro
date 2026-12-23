interface AuthHeaderProps {
  title: string;
  description: string;
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <p className="text-2xl font-bold">{title}</p>
      <p className="text-sm text-balance text-muted-foreground">{description}</p>
    </div>
  );
}
