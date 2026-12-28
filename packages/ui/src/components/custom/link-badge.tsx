import { Badge } from '@workspace/ui/components/badge';

interface LinkBadgeProps {
  text?: string;
  href: string;
}

// Opens on Its Own, Also Inside a Row That Opens Its Record
export function LinkBadge({ text, href }: LinkBadgeProps) {
  if (!text) return <span className="text-muted-foreground">None</span>;

  return (
    <Badge
      asChild
      variant="outline"
    >
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => e.stopPropagation()}
      >
        {text}
      </a>
    </Badge>
  );
}
