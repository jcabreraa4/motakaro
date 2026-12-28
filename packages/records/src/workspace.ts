import type { ConvexHttpClient } from 'convex/browser';
import type { ToolContext } from 'eve/tools';
import type { z } from 'zod';

import type { Permission } from '@workspace/backend/schema';

// Works as the Person Who Writes, in Their Time Zone
interface Access {
  convex: ConvexHttpClient;
  timeZone: string;
  names: Record<string, string>; // Of the Records That Others Belong To
}

export type RecordsContext = Access & Pick<ToolContext, 'session' | 'getSandbox'>;

export interface RecordData {
  _id: string;
  organizationId?: string;
  clientVisible?: boolean;
  published?: boolean;
}

// What the Agent Reads, the Date Is Used to Filter and Sort
export interface Row {
  id: string;
  date?: string;
  [field: string]: unknown;
}

export interface Filters {
  organizationId?: string | null; // Null in the Internal Records of Motakaro
  mine?: boolean;
  search?: string;
}

// Methods Accept Any Section in the Same List
export interface Section<T extends RecordData = RecordData, C extends z.ZodObject = z.ZodObject, U extends z.ZodObject = z.ZodObject> {
  name: string; // Of One Record
  hasSearch?: boolean; // Done by the Backend, for the Ones With Thousands
  hasSharedNote?: boolean; // The Clients Also See It
  list(ctx: RecordsContext, filters: Filters): Promise<T[]>;
  get(access: Access, id: string): Promise<T | null | undefined>;
  toRow(record: T, ctx: RecordsContext): Row;
  read?(ctx: RecordsContext, record: T): Promise<object>; // Too Long for a List
  create?: {
    input: C;
    isSensitive?(data: z.infer<C>): boolean;
    run(ctx: RecordsContext, data: z.infer<C>): Promise<string | void>; // Returns the Id When There Is One
  };
  update?: {
    input: U;
    isSensitive?(data: z.infer<U>): boolean;
    toPrompt?(data: z.infer<U>): string | undefined; // When It Does More Than Changing Fields
    run(ctx: RecordsContext, record: T, data: z.infer<U>): Promise<string | void | null>; // Returns a Status When It Takes a While
  };
  remove?(ctx: RecordsContext, record: T, reason: string): Promise<unknown>;
}

export interface Workspace {
  sections: Record<string, Section>;
  filters?: z.ZodRawShape; // Only in Admins
  open(ctx: Pick<ToolContext, 'session'>): Promise<Access>;
  getPermission(ctx: Pick<ToolContext, 'session'>): Promise<Permission>; // The Current One, Also in Running Tasks
  isShared(record: Partial<RecordData>): boolean; // Its Changes Reach Someone Else
}

// Keeps the Types of the Record and Its Inputs
export function defineSection<T extends RecordData, C extends z.ZodObject, U extends z.ZodObject>(section: Section<T, C, U>) {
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
