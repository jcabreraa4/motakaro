import { ContactRoundIcon } from 'lucide-react';
import { useCurrentFrame } from 'remotion';

import { MoreIcon, StatusBadge, row, ui } from '@workspace/videos/components/app/app-pieces';
import { prospects, times } from '@workspace/videos/components/app/app-script';
import { enter } from '@workspace/videos/utils/keyframes';

export function ProspectsTable({ isNarrow }: { isNarrow: boolean }) {
  const frame = useCurrentFrame();
  const moved = prospects.filter(({ isMoved }) => isMoved);

  return (
    <div>
      <div style={{ ...row, height: 44, padding: '0 8px', fontWeight: 500 }}>
        <div style={{ flex: 1 }}>Name</div>
        {!isNarrow && <div style={{ width: 220 }}>Company</div>}
        <div style={{ width: 170 }}>Status</div>
        <div>Actions</div>
      </div>
      {prospects.map((prospect) => {
        const at = times.moved + moved.indexOf(prospect) * 5;
        const hasMoved = prospect.isMoved && frame >= at;
        const pop = hasMoved ? 1 + 0.18 * (1 - enter(frame, at, 12)) : 1;
        return (
          <div
            key={prospect.name}
            style={{ ...row, height: 56, padding: '0 8px', borderBottom: `1px solid ${ui.border}`, backgroundColor: hasMoved ? `rgb(1 111 244 / ${0.09 * (1 - enter(frame, at, 24))})` : undefined }}
          >
            <div style={{ ...row, flex: 1, gap: 18, fontWeight: 500 }}>
              <ContactRoundIcon
                size={22}
                style={{ marginLeft: 8 }}
              />
              {prospect.name}
            </div>
            {!isNarrow && <div style={{ width: 220, color: ui.muted }}>{prospect.company}</div>}
            <div style={{ width: 170 }}>
              <StatusBadge
                status={hasMoved ? 'Meeting' : prospect.status}
                scale={pop}
              />
            </div>
            <div style={{ width: 40 }}>
              <MoreIcon />
            </div>
          </div>
        );
      })}
    </div>
  );
}
