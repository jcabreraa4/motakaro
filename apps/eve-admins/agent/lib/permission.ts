import type { ConvexHttpClient } from 'convex/browser';

import { api } from '@workspace/backend/_generated/api';
import type { Permission } from '@workspace/backend/schema';

// Allowed Without Asking
export async function getPermission(convex: ConvexHttpClient) {
  const admin = await convex.query(api.admins.get, {});
  return admin?.permission ?? 'ask';
}

export async function setPermission(convex: ConvexHttpClient, permission: Permission) {
  await convex.mutation(api.admins.update, { permission });
}

// Same Names as the App
const permissions: Record<Permission, { label: string; description: string }> = {
  read: { label: 'Read Only', description: 'Finds and answers, never changes anything.' },
  ask: { label: 'Ask First', description: 'Asks before deleting or reaching others.' },
  full: { label: 'Full Access', description: 'Does everything without asking.' }
};

const names = Object.keys(permissions) as Permission[];

// Menu in Telegram
export const permissionText = names.map((name) => `${permissions[name].label}: ${permissions[name].description}`).join('\n');

export function permissionButtons(current: Permission) {
  return { inline_keyboard: names.map((name) => [{ text: `${name === current ? '✓ ' : ''}${permissions[name].label}`, callback_data: `permission:${name}` }]) };
}

export function readPermission(data = '') {
  return names.find((name) => data === `permission:${name}`);
}
