import type { Status } from '@workspace/videos/components/app/app-pieces';

export const message = 'Move Anna, Leo and Priya to Meeting';

interface Prospect {
  name: string;
  role: string;
  company: string;
  status: Status;
  isMoved?: boolean;
}

// Invented People and Companies
export const prospects: Prospect[] = [
  { name: 'Anna Weber', role: 'CEO', company: 'Nordlift', status: 'Interested', isMoved: true },
  { name: 'Tom Hughes', role: 'COO', company: 'Fernway', status: 'Contacted' },
  { name: 'Leo Martins', role: 'CTO', company: 'Brightpath', status: 'Interested', isMoved: true },
  { name: 'Priya Shah', role: 'Founder', company: 'Datawell', status: 'Interested', isMoved: true },
  { name: 'Mark Olsen', role: 'CFO', company: 'Kelvinworks', status: 'Contacted' },
  { name: 'Clara Ruiz', role: 'CMO', company: 'Solvanta', status: 'New' },
  { name: 'Ivan Petrov', role: 'VP Sales', company: 'Gridmark', status: 'Contacted' },
  { name: 'Emma Clarke', role: 'CEO', company: 'Lumenstack', status: 'New' }
];

// Frames of the Scene
export const times = { open: 42, focus: 74, typing: 78, typed: 110, send: 119, thinking: 126, searching: 136, updating: 150, asked: 163, approve: 190, moved: 206 };
