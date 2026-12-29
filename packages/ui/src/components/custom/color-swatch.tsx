import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

interface ColorSwatchProps {
  color?: string;
  isActive: boolean;
  onClick: () => void;
  children?: React.ReactNode; // Icon for No Color
}

export function ColorSwatch({ color, isActive, onClick, children }: ColorSwatchProps) {
  return (
    <Button
      onClick={onClick}
      style={color ? { backgroundColor: color } : undefined}
      className={cn('size-6 rounded-full border border-black/25 p-0 transition-transform hover:scale-110', !color && !children && 'bg-black dark:bg-white', children && 'bg-transparent text-muted-foreground hover:bg-transparent dark:border-white/25', isActive && 'outline-2 outline-offset-2 outline-black dark:outline-white')}
    >
      {children}
    </Button>
  );
}
