import type { ReactNode } from 'react';

import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react';

import { Spinner } from '@workspace/ui/components/spinner';
import { TraceDescription, TraceIcon, TraceLine, TraceTitle } from '@workspace/ui/components/trace';

interface AgentsLineProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  status?: 'running' | 'error';
}

export function AgentsLine({ icon, title, description, status }: AgentsLineProps) {
  return (
    <TraceLine status={status}>
      <TraceIcon>{icon ?? (status === 'running' ? <Spinner /> : status === 'error' ? <CircleAlertIcon /> : <CircleCheckIcon />)}</TraceIcon>
      <TraceTitle>{title}</TraceTitle>
      {description && <TraceDescription>{description}</TraceDescription>}
    </TraceLine>
  );
}
