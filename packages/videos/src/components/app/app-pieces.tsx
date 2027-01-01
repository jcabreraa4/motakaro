import type { CSSProperties, ReactNode } from 'react';

import { BellIcon, BuildingIcon, CalendarDaysIcon, ChartColumnIcon, ChevronDownIcon, ChevronsUpDownIcon, ContactRoundIcon, EllipsisIcon, FileTextIcon, GhostIcon, HeadsetIcon, ImageIcon, LayoutDashboardIcon, ListTodoIcon, type LucideIcon, MoonIcon, PanelLeftIcon, PlusIcon, SearchIcon, SendIcon, Share2Icon } from 'lucide-react';
import { Img } from 'remotion';

import { images } from '@workspace/videos/utils/video-assets';
import { blue } from '@workspace/videos/utils/video-tones';

// Same Design as the Apps
export const ui = { border: '#e5e5e5', muted: '#737373', soft: '#f5f5f5', sidebar: '#fafafa', ink: '#0a0a0a', blue, green: '#15803d' };

export const row: CSSProperties = { display: 'flex', alignItems: 'center' };
export const card: CSSProperties = { backgroundColor: '#ffffff', border: `1px solid ${ui.border}`, borderRadius: 8 };

const sections: { title: string; items: [string, LucideIcon][] }[] = [
  {
    title: 'Workspace',
    items: [
      ['Overview', LayoutDashboardIcon],
      ['Todolist', ListTodoIcon],
      ['Meetings', HeadsetIcon],
      ['Multimedia', ImageIcon],
      ['Documents', FileTextIcon]
    ]
  },
  {
    title: 'Publishing',
    items: [
      ['Posts', SendIcon],
      ['Calendar', CalendarDaysIcon],
      ['Accounts', Share2Icon]
    ]
  },
  {
    title: 'Pipeline',
    items: [
      ['Prospects', ContactRoundIcon],
      ['Companies', BuildingIcon],
      ['Analytics', ChartColumnIcon]
    ]
  }
];

function Account({ image, name, detail }: { image: string; name: string; detail: string }) {
  return (
    <div style={{ ...row, gap: 8, padding: 8 }}>
      <Img
        src={image}
        style={{ width: 32, height: 32, borderRadius: 99 }}
      />
      <div style={{ flex: 1, lineHeight: 1.25 }}>
        <div style={{ fontWeight: 500 }}>{name}</div>
        <div style={{ fontSize: 12 }}>{detail}</div>
      </div>
      <ChevronsUpDownIcon size={16} />
    </div>
  );
}

export function AppSidebar({ active }: { active: string }) {
  return (
    <div style={{ width: 256, padding: 8, display: 'flex', flexDirection: 'column' }}>
      <Account
        image={images.northwind}
        name="Northwind"
        detail="Rollout"
      />
      {sections.map(({ title, items }) => (
        <div
          key={title}
          style={{ padding: 8 }}
        >
          <div style={{ padding: '6px 8px', fontSize: 12, fontWeight: 500, color: '#525252' }}>{title}</div>
          {items.map(([name, Icon]) => (
            <div
              key={name}
              style={{ ...row, gap: 8, height: 32, padding: '0 8px', marginBottom: 4, borderRadius: 6, ...(name === active && { backgroundColor: '#171717', color: '#ffffff' }) }}
            >
              <Icon size={16} />
              {name}
            </div>
          ))}
        </div>
      ))}
      <div style={{ marginTop: 'auto' }}>
        <Account
          image={images.laura}
          name="Laura Collins"
          detail="laura@northwind.com"
        />
      </div>
    </div>
  );
}

export function AppHeader({ title, isAgentHovered }: { title: string; isAgentHovered: boolean }) {
  return (
    <div style={{ ...row, height: 64, padding: '0 16px', gap: 8, borderBottom: `1px solid ${ui.border}`, flexShrink: 0 }}>
      <PanelLeftIcon size={18} />
      <div style={{ width: 1, height: 16, margin: '0 8px', backgroundColor: ui.border }} />
      <div style={{ flex: 1, fontWeight: 500 }}>{title}</div>
      {[BellIcon, MoonIcon, GhostIcon].map((Icon, index) => (
        <div
          key={index}
          style={{ ...row, justifyContent: 'center', width: 36, height: 36, borderRadius: 8, backgroundColor: index === 2 && isAgentHovered ? ui.soft : undefined }}
        >
          <Icon size={20} />
        </div>
      ))}
    </div>
  );
}

export function AppToolbar({ action, hasSpace }: { action: string; hasSpace: boolean }) {
  const control: CSSProperties = { ...card, ...row, height: 36, padding: '0 10px', gap: 8 };

  return (
    <div style={{ ...row, gap: 16 }}>
      {hasSpace && (
        <div style={{ ...control, width: 180, justifyContent: 'space-between' }}>
          Unfiltered
          <ChevronDownIcon
            size={16}
            color={ui.muted}
          />
        </div>
      )}
      <div style={{ ...control, flex: 1, color: ui.muted }}>
        <SearchIcon size={16} />
        Search
      </div>
      <div style={{ ...control, width: 180, justifyContent: 'center', fontWeight: 500 }}>
        <PlusIcon size={16} />
        {action}
      </div>
    </div>
  );
}

const tones = { New: { border: `1px solid ${ui.border}`, color: ui.ink }, Contacted: { backgroundColor: ui.soft, color: ui.ink }, Interested: { backgroundColor: '#e6f1fe', color: ui.blue }, Meeting: { backgroundColor: '#e8f5ec', color: ui.green } };

export type Status = keyof typeof tones;

export function StatusBadge({ status, scale = 1 }: { status: Status; scale?: number }) {
  return <div style={{ ...row, justifyContent: 'center', width: 96, height: 20, flexShrink: 0, borderRadius: 99, fontSize: 12, fontWeight: 500, transform: `scale(${scale})`, ...tones[status] }}>{status}</div>;
}

export function MoreIcon() {
  return <EllipsisIcon size={16} />;
}

export function ButtonBox({ isPrimary, isPressed, children }: { isPrimary?: boolean; isPressed?: boolean; children: ReactNode }) {
  return <div style={{ ...row, height: 32, padding: '0 10px', borderRadius: 8, fontWeight: 500, border: `1px solid ${isPrimary ? '#171717' : ui.border}`, backgroundColor: isPrimary ? '#171717' : '#ffffff', color: isPrimary ? '#ffffff' : ui.ink, transform: isPressed ? 'scale(0.96)' : undefined }}>{children}</div>;
}
