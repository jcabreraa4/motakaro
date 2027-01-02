import { api } from '@workspace/backend/_generated/api';
import type { TestPerson } from '@workspace/testing/utils/test-person';

const testWord = 'Zeta'; // In the Name of Each One

let count = Date.now() % 10_000;

// Never Repeated
export function createName(name: string) {
  return `${name} ${testWord}${count++}`;
}

const search = { search: testWord, paginationOpts: { numItems: 50, cursor: null } };

const isTest = ({ name, surname = '' }: { name: string; surname?: string }) => `${name} ${surname}`.includes(testWord);

export async function findDocuments({ app, openConvex }: TestPerson) {
  const { page } = await (await openConvex()).query(app === 'admins' ? api.documents.browse : api.documents.clientBrowse, search);
  return page.filter(isTest);
}

// Prospects in the Interface
export async function findPeople({ openConvex }: TestPerson) {
  const { page } = await (await openConvex()).query(api.people.browse, search);
  return page.filter(isTest);
}

// Only the Team Changes Them
export async function findPosts({ openConvex }: TestPerson) {
  const { page } = await (await openConvex()).query(api.posts.browse, search);
  return page.filter(isTest);
}

export async function findTasks({ openConvex }: TestPerson) {
  const { page } = await (await openConvex()).query(api.tasks.browse, search);
  return page.filter(isTest);
}

export async function createDocument({ app, openConvex }: TestPerson, name: string, markdown: string) {
  const convex = await openConvex();
  const isAdmin = app === 'admins';

  // Create Document
  const id = await convex.mutation(isAdmin ? api.documents.create : api.documents.clientCreate, {});
  await convex.mutation(isAdmin ? api.documents.update : api.documents.clientUpdate, { id, name });
  await convex.mutation(api.texts.write, { id, markdown });
  return id;
}

// Also from Broken Runs
export async function removeRecords(person: TestPerson) {
  const convex = await person.openConvex();
  const isAdmin = person.app === 'admins';

  // Remove Records
  for (const { _id: id } of await findDocuments(person)) await convex.mutation(isAdmin ? api.documents.remove : api.documents.clientRemove, { id });
  for (const { _id: id } of await findPeople(person)) await convex.mutation(api.people.remove, { id });
  if (isAdmin) {
    for (const { _id: id } of await findPosts(person)) await convex.mutation(api.posts.remove, { id });
    for (const { _id: id } of await findTasks(person)) await convex.mutation(api.tasks.remove, { id });
  }

  // Remove Threads
  for (const { sessionId, owned } of await convex.query(api.threads.list, {})) if (owned) await convex.mutation(api.threads.remove, { sessionId });
}
