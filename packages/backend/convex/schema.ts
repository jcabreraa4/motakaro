import { defineSchema, defineTable } from 'convex/server';
import { type Infer, v } from 'convex/values';

import { Doc, Id } from './_generated/dataModel';

// Admins and Clients
export const usersLocation = v.object({ city: v.string(), country: v.string(), latitude: v.number(), longitude: v.number() });
export const usersPermission = v.union(v.literal('read'), v.literal('ask'), v.literal('full')); // Of Their Agent

// Organizations
export const organizationsPlan = v.union(v.literal('inactive'), v.literal('rollout'), v.literal('scaling'));

// Memberships
export const membershipsRole = v.union(v.literal('org:member'), v.literal('org:admin'));

// Meetings
export const meetingsStatus = v.union(v.literal('scheduled'), v.literal('cancelled'), v.literal('rejected'), v.literal('ongoing'), v.literal('finished'));
export const meetingsActor = v.union(v.literal('admins'), v.literal('clients'));

// Tasks
export const tasksStatus = v.union(v.literal('pending'), v.literal('ongoing'), v.literal('finished'));

// Invoices
export const invoicesStatus = v.union(v.literal('pending'), v.literal('paid'));
export const invoicesCurrency = v.union(v.literal('usd'), v.literal('eur'));

// People
export const peopleStatus = v.union(v.literal('new'), v.literal('contacted'), v.literal('interested'), v.literal('meeting'), v.literal('won'), v.literal('lost'));
export const peopleSource = v.union(v.literal('website'), v.literal('outbound'), v.literal('social'), v.literal('referral'), v.literal('event'));

// Messages
export const messagesRole = v.union(v.literal('user'), v.literal('assistant'));

// Multimedia
export const multimediaBucket = v.union(v.literal('public'), v.literal('private'));

export const multimediaKind = v.union(v.literal('image'), v.literal('video'), v.literal('audio'), v.literal('pdf'), v.literal('other'));

// Notifications
export const notificationsKind = v.union(v.literal('unread'), v.literal('important'));

// Accounts
export const accountsPlatform = v.union(v.literal('linkedin'), v.literal('twitter'));
export const accountsStatus = v.union(v.literal('connected'), v.literal('disconnected'));

// Posts
export const postsStatus = v.union(v.literal('draft'), v.literal('scheduled'), v.literal('publishing'), v.literal('published'), v.literal('failed'));

export const postsResult = v.object({
  accountId: v.id('accounts'),
  published: v.boolean(),
  url: v.optional(v.string()),
  error: v.optional(v.string())
});

// Email and Phone Search
// First One Is the Main
export const peopleCompanies = v.array(v.object({ id: v.id('companies'), role: v.optional(v.string()) }));

export const peopleEnrichment = v.object({
  status: v.union(v.literal('searching'), v.literal('found'), v.literal('missing'), v.literal('failed')),
  date: v.number()
});

// Attachments
export const attachmentsTarget = v.union(v.literal('library'), v.id('documents'), v.id('meetings'), v.id('posts'), v.id('resources'), v.id('threads'));

// Threads
export const threadsStatus = v.union(v.literal('working'), v.literal('waiting')); // For an Approval

// Cursors
export const cursorsTarget = v.union(v.id('documents'), v.id('resources'));

// Database Schema
export default defineSchema({
  // Motakaro Admins
  admins: defineTable({
    // Primary Columns
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    surname: v.string(),
    avatar: v.string(),

    onboarded: v.boolean(),

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    seen: v.optional(v.number()),
    note: v.optional(v.string()),
    location: v.optional(usersLocation), // From Last Visit
    permission: v.optional(usersPermission),

    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  }).index('by_clerkId', ['clerkId']),

  // Motakaro Clients
  clients: defineTable({
    // Primary Columns
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    surname: v.string(),
    avatar: v.string(),

    onboarded: v.boolean(),

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    seen: v.optional(v.number()),
    note: v.optional(v.string()),
    location: v.optional(usersLocation), // From Last Visit
    permission: v.optional(usersPermission),

    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string()),

    // Derived Columns
    words: v.optional(v.string())
  })
    .index('by_clerkId', ['clerkId'])
    .index('by_email', ['email'])
    .index('by_starred', ['starred'])
    .index('by_updated', ['updated'])
    .index('by_words', ['words'])
    .searchIndex('search_words', { searchField: 'words' }),

  // Motakaro Organizations
  organizations: defineTable({
    // Primary Columns
    clerkId: v.string(),
    name: v.string(),
    slug: v.string(),
    logo: v.string(),
    plan: organizationsPlan,

    onboarded: v.boolean(),

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    note: v.optional(v.string()),

    website: v.optional(v.string()),
    industry: v.optional(v.string()),
    language: v.optional(v.string()),

    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  }).index('by_clerkId', ['clerkId']),

  // Client Memberships
  memberships: defineTable({
    // Primary Columns
    role: membershipsRole,
    clientId: v.id('clients'),
    organizationId: v.id('organizations'),

    updated: v.number()
  })
    .index('by_clientId', ['clientId'])
    .index('by_organizationId', ['organizationId'])
    .index('by_clientId_organizationId', ['clientId', 'organizationId']),

  // Client Invitations
  invitations: defineTable({
    // Primary Columns
    clerkId: v.string(),
    email: v.string(),
    role: membershipsRole,
    expires: v.number(),
    organizationId: v.id('organizations'),

    updated: v.number()
  })
    .index('by_clerkId', ['clerkId'])
    .index('by_organizationId_expires', ['organizationId', 'expires']),

  // Organization Meetings
  meetings: defineTable({
    // Primary Columns
    calcomId: v.string(),
    name: v.string(),
    note: v.string(),

    start: v.number(),
    end: v.number(),
    organizer: v.string(),
    attendees: v.array(v.string()),
    status: meetingsStatus,

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    link: v.optional(v.string()), // Only in Video Calls
    message: v.optional(v.string()), // Written When Booking
    website: v.optional(v.string()),
    attribution: v.optional(v.string()),

    actor: v.optional(meetingsActor), // Who Changes It
    rescheduling: v.optional(v.string()),
    cancellation: v.optional(v.string()),
    rejection: v.optional(v.string()),

    // Derived Columns
    words: v.optional(v.string()),
    organizationWords: v.optional(v.string()),
    position: v.optional(v.array(v.number())),

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_calcomId', ['calcomId'])
    .index('by_start', ['start'])
    .index('by_status', ['status'])
    .index('by_words', ['words'])
    .index('by_organizationWords', ['organizationWords'])
    .index('by_starred_position', ['starred', 'position'])
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_start', ['organizationId', 'start'])
    .index('by_organizationId_status', ['organizationId', 'status'])
    .index('by_organizationId_position', ['organizationId', 'position'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId'] }),

  // Meeting Transcripts
  transcripts: defineTable({
    // Primary Columns
    meetingId: v.id('meetings'),
    content: v.string(),

    updated: v.number()
  }).index('by_meetingId', ['meetingId']),

  // Organization Notifications
  notifications: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    read: v.boolean(),
    content: v.string(),

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    link: v.optional(v.string()),

    // Derived Columns
    words: v.optional(v.string()),

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_link', ['organizationId', 'link'])
    .index('by_organizationId_read', ['organizationId', 'read'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId'] }),

  // Organization Tasks
  tasks: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    status: tasksStatus,

    starred: v.boolean(),
    updated: v.number(),

    clientVisible: v.boolean(),
    clientStarred: v.boolean(),

    // Additional Columns
    due: v.optional(v.string()), // Day Like 2026-12-31

    // Derived Columns
    words: v.optional(v.string()),
    assigneeWords: v.optional(v.string()),
    dueWords: v.optional(v.string()),
    position: v.optional(v.array(v.number())),

    // Relationship Columns
    personId: v.optional(v.id('people')), // Created from a Prospect
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_status', ['status'])
    .index('by_personId', ['personId'])
    .index('by_organizationId_dueWords', ['organizationId', 'dueWords'])
    .index('by_organizationId_status', ['organizationId', 'status'])
    .index('by_organizationId_words', ['organizationId', 'words'])
    .index('by_organizationId_assigneeWords', ['organizationId', 'assigneeWords'])
    .index('by_organizationId_starred_position', ['organizationId', 'starred', 'position'])
    .index('by_organizationId_clientVisible_dueWords', ['organizationId', 'clientVisible', 'dueWords'])
    .index('by_organizationId_clientVisible_status', ['organizationId', 'clientVisible', 'status'])
    .index('by_organizationId_clientVisible_words', ['organizationId', 'clientVisible', 'words'])
    .index('by_organizationId_clientVisible_clientStarred_position', ['organizationId', 'clientVisible', 'clientStarred', 'position'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId', 'clientVisible'] }),

  // Task Assignments
  assignments: defineTable({
    // Primary Columns
    taskId: v.id('tasks'),
    adminId: v.id('admins'),

    updated: v.number()
  })
    .index('by_taskId', ['taskId'])
    .index('by_adminId', ['adminId']),

  // Organization Multimedia
  multimedia: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number(),

    starred: v.boolean(),
    updated: v.number(),

    clientVisible: v.boolean(),
    clientNote: v.optional(v.string()),
    clientStarred: v.boolean(),

    // Derived Columns
    words: v.optional(v.string()),
    kind: v.optional(multimediaKind),
    library: v.optional(v.boolean()), // Shown in the Library

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_key', ['key'])
    .index('by_organizationId_starred_updated', ['organizationId', 'starred', 'updated'])
    .index('by_organizationId_clientVisible_clientStarred_updated', ['organizationId', 'clientVisible', 'clientStarred', 'updated'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId', 'clientVisible'] }),

  // Multimedia Attachments
  attachments: defineTable({
    // Primary Columns
    target: attachmentsTarget, // Where Used
    multimediaId: v.id('multimedia'),

    updated: v.number()
  })
    .index('by_target', ['target'])
    .index('by_multimediaId_target', ['multimediaId', 'target']),

  // Organization Documents
  documents: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    starred: v.boolean(),
    updated: v.number(),

    clientVisible: v.boolean(),
    clientNote: v.optional(v.string()),
    clientStarred: v.boolean(),

    // Derived Columns
    words: v.optional(v.string()),

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_words', ['organizationId', 'words'])
    .index('by_organizationId_updated', ['organizationId', 'updated'])
    .index('by_organizationId_starred_updated', ['organizationId', 'starred', 'updated'])
    .index('by_organizationId_clientVisible', ['organizationId', 'clientVisible'])
    .index('by_organizationId_clientVisible_words', ['organizationId', 'clientVisible', 'words'])
    .index('by_organizationId_clientVisible_updated', ['organizationId', 'clientVisible', 'updated'])
    .index('by_organizationId_clientVisible_clientStarred_updated', ['organizationId', 'clientVisible', 'clientStarred', 'updated'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId', 'clientVisible'] }),

  // Organization People
  people: defineTable({
    // Primary Columns
    name: v.string(),
    surname: v.string(),
    note: v.string(),

    status: peopleStatus,

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    role: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    value: v.optional(v.number()), // Expected from the Sale
    source: v.optional(peopleSource), // How They Arrived
    lostReason: v.optional(v.string()),
    enrichment: v.optional(peopleEnrichment), // The Last One

    // Derived Columns
    words: v.optional(v.string()),
    companyWords: v.optional(v.string()),

    // Relationship Columns
    companyId: v.optional(v.id('companies')), // The Main One, the Others in Jobs
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_email', ['organizationId', 'email'])
    .index('by_organizationId_linkedin', ['organizationId', 'linkedin'])
    .index('by_organizationId_words', ['organizationId', 'words'])
    .index('by_organizationId_companyWords', ['organizationId', 'companyWords'])
    .index('by_organizationId_status', ['organizationId', 'status'])
    .index('by_organizationId_updated', ['organizationId', 'updated'])
    .index('by_organizationId_starred_updated', ['organizationId', 'starred', 'updated'])
    .index('by_companyId_starred_updated', ['companyId', 'starred', 'updated'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId', 'companyId'] }),

  // Each Status of a Person
  stages: defineTable({
    // Primary Columns
    status: peopleStatus,
    previous: v.optional(peopleStatus), // Empty When Created
    date: v.number(),

    // Relationship Columns
    personId: v.id('people'),
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_personId', ['personId'])
    .index('by_organizationId_status_date', ['organizationId', 'status', 'date']),

  // Other Companies of a Person
  jobs: defineTable({
    // Primary Columns
    role: v.optional(v.string()),
    personId: v.id('people'),
    companyId: v.id('companies'),

    updated: v.number()
  })
    .index('by_personId', ['personId'])
    .index('by_companyId', ['companyId']),

  // Organization Companies
  companies: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    website: v.optional(v.string()), // Only the Domain
    linkedin: v.optional(v.string()),
    phone: v.optional(v.string()),
    industry: v.optional(v.string()),
    size: v.optional(v.string()),
    country: v.optional(v.string()),

    // Derived Columns
    words: v.optional(v.string()),

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_website', ['organizationId', 'website'])
    .index('by_organizationId_industry', ['organizationId', 'industry'])
    .index('by_organizationId_linkedin', ['organizationId', 'linkedin'])
    .index('by_organizationId_words', ['organizationId', 'words'])
    .index('by_organizationId_updated', ['organizationId', 'updated'])
    .index('by_organizationId_starred_updated', ['organizationId', 'starred', 'updated'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId'] }),

  // Organization Social Accounts
  accounts: defineTable({
    // Primary Columns
    zernioId: v.string(),
    platform: accountsPlatform,
    name: v.string(),
    username: v.string(),
    avatar: v.string(),
    status: accountsStatus,

    updated: v.number(),

    // Relationship Columns
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_zernioId', ['zernioId'])
    .index('by_organizationId', ['organizationId']),

  // Organization Posts
  posts: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    content: v.string(),
    status: postsStatus,
    results: v.array(postsResult), // One per Account

    starred: v.boolean(),
    updated: v.number(),

    clientVisible: v.boolean(),

    // Additional Columns
    date: v.optional(v.number()), // Publication Date
    twitterContent: v.optional(v.string()), // Shorter Text for X
    twitterThread: v.optional(v.array(v.string())), // Posts After the First One

    // Derived Columns
    words: v.optional(v.string()),

    // Relationship Columns
    accountIds: v.array(v.id('accounts')),
    fileIds: v.array(v.id('multimedia')), // In Their Order
    organizationId: v.optional(v.id('organizations'))
  })
    .index('by_organizationId_words', ['organizationId', 'words'])
    .index('by_organizationId_status', ['organizationId', 'status'])
    .index('by_organizationId_date', ['organizationId', 'date'])
    .index('by_organizationId_updated', ['organizationId', 'updated'])
    .index('by_organizationId_starred_updated', ['organizationId', 'starred', 'updated'])
    .index('by_organizationId_clientVisible_date', ['organizationId', 'clientVisible', 'date'])
    .index('by_organizationId_clientVisible_words', ['organizationId', 'clientVisible', 'words'])
    .index('by_organizationId_clientVisible_status', ['organizationId', 'clientVisible', 'status'])
    .index('by_organizationId_clientVisible_updated', ['organizationId', 'clientVisible', 'updated'])
    .searchIndex('search_words', { searchField: 'words', filterFields: ['organizationId', 'clientVisible'] }),

  // Organization Invoices
  invoices: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    amount: v.number(),
    currency: invoicesCurrency,
    status: invoicesStatus,
    date: v.string(), // Day Like 2026-12-31

    starred: v.boolean(),
    updated: v.number(),

    // Additional Columns
    clerkId: v.optional(v.string()), // Only in Clerk Payments

    // Derived Columns
    words: v.optional(v.string()),
    organizationWords: v.optional(v.string()),

    // Relationship Columns
    organizationId: v.id('organizations')
  })
    .index('by_clerkId', ['clerkId'])
    .index('by_amount', ['amount'])
    .index('by_status', ['status'])
    .index('by_date', ['date'])
    .index('by_starred', ['starred'])
    .index('by_updated', ['updated'])
    .index('by_words', ['words'])
    .index('by_organizationWords', ['organizationWords'])
    .index('by_organizationId', ['organizationId'])
    .index('by_organizationId_date', ['organizationId', 'date'])
    .searchIndex('search_words', { searchField: 'words' }),

  // Agent Threads
  threads: defineTable({
    // Primary Columns
    sessionId: v.string(), // Eve Session
    name: v.string(),

    updated: v.number(),

    // Clerk Owner
    userId: v.string(),
    orgId: v.optional(v.string()), // Only in Clients

    // Additional Columns
    starred: v.optional(v.boolean()),
    shared: v.optional(v.boolean()), // Open to the Organization
    status: v.optional(threadsStatus), // Only during a Turn
    removed: v.optional(v.boolean()) // Keeps the Id Taken
  })
    .index('by_sessionId', ['sessionId'])
    .index('by_removed_updated', ['removed', 'updated'])
    .index('by_orgId_shared_updated', ['orgId', 'shared', 'updated'])
    .index('by_userId_orgId_updated', ['userId', 'orgId', 'updated']),

  // Landing Conversations
  conversations: defineTable({
    // Primary Columns
    chatId: v.string(), // Created by the Browser
    name: v.string(), // First Question
    note: v.string(),

    messages: v.number(),

    starred: v.boolean(),
    updated: v.number(), // Last Message

    // Derived Columns
    words: v.optional(v.string())
  })
    .index('by_chatId', ['chatId'])
    .index('by_updated', ['updated'])
    .index('by_words', ['words'])
    .index('by_messages', ['messages'])
    .index('by_starred_updated', ['starred', 'updated'])
    .searchIndex('search_words', { searchField: 'words' }),

  // Conversation Messages
  messages: defineTable({
    // Primary Columns
    role: messagesRole,
    text: v.string(),
    conversationId: v.id('conversations')
  }).index('by_conversationId', ['conversationId']),

  // Motakaro Resources
  resources: defineTable({
    // Primary Columns
    name: v.string(),
    note: v.string(),

    slug: v.string(),

    thumbnail: v.string(),
    published: v.boolean(),

    starred: v.boolean(),
    updated: v.number(),

    // Derived Columns
    words: v.optional(v.string())
  })
    .index('by_slug', ['slug'])
    .index('by_published', ['published'])
    .index('by_starred_updated', ['starred', 'updated'])
    .searchIndex('search_words', { searchField: 'words' }),

  // Text Cursors
  cursors: defineTable({
    // Primary Columns
    target: cursorsTarget, // Its Text
    sessionId: v.string(), // One per Editor
    name: v.string(),

    anchor: v.number(),
    head: v.number(),
    version: v.number(), // Of the Text

    updated: v.number()
  }).index('by_target_sessionId', ['target', 'sessionId'])
});

// Schema Types
export type Admin = Doc<'admins'>;
export type Client = Doc<'clients'>;
export type Permission = Infer<typeof usersPermission>;
export type Organization = Doc<'organizations'>;
export type Membership = Doc<'memberships'>;
export type Invitation = Doc<'invitations'>;
export type Meeting = Doc<'meetings'>;
export type Task = Doc<'tasks'> & { adminIds: Id<'admins'>[]; person?: string }; // Name of the Prospect
export type Assignment = Doc<'assignments'>;
export type Notification = Doc<'notifications'>;
export type MediaFile = Doc<'multimedia'> & { url: string };
export type Attachment = Doc<'attachments'>;
export type Document = Doc<'documents'>;
export type Cursor = Doc<'cursors'>;
export type PersonCompany = Infer<typeof peopleCompanies>[number] & { name: string };
export type Person = Doc<'people'> & { company?: string; companies: PersonCompany[] }; // Name of the Main One
export type Company = Doc<'companies'>;
export type Account = Doc<'accounts'>;
export type Post = Doc<'posts'>;
export type PostData = Post & { accounts: Account[]; files: (Pick<Doc<'multimedia'>, '_id' | 'name' | 'type'> & { url: string })[] };
export type Invoice = Doc<'invoices'>;
export type Thread = Doc<'threads'>;
export type Conversation = Doc<'conversations'>;
export type Message = Doc<'messages'>;
export type Resource = Doc<'resources'>;

// Client Types
export type { ClientDocument } from './documents';
export type { ClientMediaFile } from './multimedia';
export type { ClientMeeting } from './meetings';
export type { ClientOrganization } from './organizations';
export type { ClientPost } from './posts';
export type { ClientTask } from './tasks';
