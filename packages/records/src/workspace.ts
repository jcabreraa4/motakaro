import type { ConvexHttpClient } from 'convex/browser';
import type { SessionAuthContext } from 'eve/context';
import type { ToolContext } from 'eve/tools';
import type { z } from 'zod';

import type { Permission } from '@workspace/backend/schema';

// Acts as the Person
interface Access {
  convex: ConvexHttpClient;
  timeZone: string;
  names: Record<string, string>; // Names of Related Records
}

export type RecordsContext = Access & Pick<ToolContext, 'session' | 'getSandbox'> & { isCut?: boolean }; // Set by `listPages`

export interface RecordData {
  _id: string;
  organizationId?: string;
  clientVisible?: boolean;
  published?: boolean;
}

// What the Agent Reads
export interface Row {
  id: string;
  date?: string;
  [field: string]: unknown;
}

export interface Filters {
  organizationId?: string | null; // Null in Motakaro
  mine?: boolean;
  search?: string;
  quiet?: boolean; // Only in Prospects
}

// Accepts Any Section
export interface Section<T extends RecordData = RecordData, D extends T = T, C extends z.ZodObject = z.ZodObject, U extends z.ZodObject = z.ZodObject, I extends z.ZodObject = z.ZodObject> {
  name: string; // Of One Record
  hasSearch?: boolean; // Searched by the Backend
  hasSharedNote?: boolean; // Only in the CRM
  list(ctx: RecordsContext, filters: Filters): Promise<T[]>;
  get(access: Access, id: string): Promise<D | null | undefined>; // With More Details
  toRow(record: T, ctx: RecordsContext): Row;
  read?(ctx: RecordsContext, record: D): Promise<object>; // Too Long for a List
  create?: {
    input: C;
    isSensitive?(data: z.infer<C>): boolean;
    run(ctx: RecordsContext, data: z.infer<C>): Promise<string | void>; // Returns the Id
  };
  update?: {
    input: U;
    isSensitive?(data: z.infer<U>): boolean;
    toPrompt?(data: z.infer<U>): string | undefined; // Explains Special Changes
    run(ctx: RecordsContext, record: T, data: z.infer<U>): Promise<string | void | null>; // Status When Slow
  };
  insert?: {
    input: I; // Several `items`
    run(ctx: RecordsContext, data: z.infer<I>): Promise<number>; // Returns How Many
  };
  remove?(ctx: RecordsContext, record: T, reason: string): Promise<unknown>;
}

export interface Workspace {
  sections: Record<string, Section>;
  filters?: z.ZodRawShape; // Only in Admins
  open(ctx: Pick<ToolContext, 'session'>): Promise<Access>;
  getPermission(ctx: Pick<ToolContext, 'session'>): Promise<Permission>; // Always the Current One
  readPerson(auth: SessionAuthContext): Promise<string | null>; // Same One in Any Medium
  isShared(record: Partial<RecordData>): boolean; // Reaches Other People
}

// Keeps the Types
export function defineSection<T extends RecordData, D extends T, C extends z.ZodObject, U extends z.ZodObject, I extends z.ZodObject>(section: Section<T, D, C, U, I>) {
  return section;
}

export function getSection(workspace: Workspace, name: string) {
  const section = workspace.sections[name];
  if (!section) throw new Error('Section not found');
  return section;
}

export async function getRecord(section: Section, access: Access, id: string) {
  const record = await section.get(access, id);
  if (!record) throw new Error(`Record ${id} not found in this section`);
  return record;
}
