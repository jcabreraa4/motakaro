import { api } from '@workspace/backend/_generated/api';
import { defineSection } from '@workspace/records/workspace';

// Shared by Both Agents, Only a Person Can Connect Them
export const accounts = defineSection({
  name: 'account',
  list: ({ convex }) => convex.query(api.accounts.list, {}),
  get: ({ convex }, id) => convex.query(api.accounts.get, { id }),
  toRow: ({ _id, name, username, platform, status }) => ({ id: _id, name, username, platform, status })
});
