import { ArrowUpRightIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';

interface DetailRowProps {
  label: string;
  link?: string; // Opened at the End
  children: React.ReactNode;
}

export function DetailRow({ label, link, children }: DetailRowProps) {
  return (
    <div className="flex min-h-9 items-center text-sm">
      <span className="w-28 shrink-0 text-muted-foreground select-none">{label}</span>
      <div className="min-w-0 flex-1 text-base md:text-sm">{children}</div>
      {link && (
        <TextTooltip text="Open">
          <Button
            asChild
            size="icon-sm"
            variant="ghost"
            className="text-muted-foreground"
          >
            <a
              href={link}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${label}`}
            >
              <ArrowUpRightIcon />
            </a>
          </Button>
        </TextTooltip>
      )}
    </div>
  );
}
