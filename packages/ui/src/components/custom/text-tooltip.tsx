import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';

interface TextTooltipProps {
  text?: string;
  side?: 'top' | 'bottom';
  children: React.ReactNode;
}

// Used Instead of the Native Title of the Browser
export function TextTooltip({ text, side, children }: TextTooltipProps) {
  if (!text) return children;

  return (
    <Tooltip>
      <TooltipTrigger
        asChild
        onFocus={(e) => !e.currentTarget.matches(':focus-visible') && e.preventDefault()} // Stays Closed When a Dialog Returns the Focus
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side={side}>{text}</TooltipContent>
    </Tooltip>
  );
}
