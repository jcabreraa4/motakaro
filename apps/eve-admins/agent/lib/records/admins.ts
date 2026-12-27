import { api } from '@workspace/backend/_generated/api';
import { defineSection } from '@workspace/records/workspace';

// People of the Motakaro Team
export const admins = defineSection({
  name: 'admin',
  list: ({ convex }) => convex.query(api.admins.list, {}),
  async get({ convex }, id) {
    const admins = await convex.query(api.admins.list, {});
    return admins.find((admin) => admin._id === id);
  },
  toRow: (admin) => ({
    id: admin._id,
    name: `${admin.name} ${admin.surname}`.trim(),
    email: admin.email,
    phone: admin.phone,
    linkedin: admin.linkedin
  })
});
