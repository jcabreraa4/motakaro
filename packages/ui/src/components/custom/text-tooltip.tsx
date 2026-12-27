import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';

interface TextTooltipProps {
  text?: string;
  children: React.ReactNode;
}

// Used Instead of the Native Title of the Browser
export function TextTooltip({ text, children }: TextTooltipProps) {
  if (!text) return children;

  return (
    <Tooltip>
      <TooltipTrigger
        asChild
        onFocus={(e) => !e.currentTarget.matches(':focus-visible') && e.preventDefault()} // Stays Closed When a Dialog Returns the Focus
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}
