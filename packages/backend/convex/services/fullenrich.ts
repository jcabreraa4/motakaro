import { ConvexError } from 'convex/values';

import { env as deployment } from '../_generated/server';
import { env } from '../env';

// Charged Only When Found
const enrichFields = { email: 'contact.work_emails', phone: 'contact.phones' };

export type EnrichField = keyof typeof enrichFields;

// LinkedIn or Name and Company
export interface EnrichContact {
  first_name: string;
  last_name?: string;
  company_name?: string;
  domain?: string;
  linkedin_url?: string;
}

export interface EnrichResult {
  status: string;
  data: {
    custom?: { person_id?: string };
    contact_info?: { most_probable_work_email?: { email: string; status: string } | null; most_probable_phone?: { number: string } | null } | null;
    profile?: { social_profiles?: { professional_network?: { url?: string } }; employment?: { current?: { title?: string; company?: { name?: string; domain?: string } } | null } } | null;
  }[];
}

// Result Comes by Webhook
export async function startEnrichment(personId: string, contact: EnrichContact, fields: EnrichField[]) {
  const response = await fetch('https://app.fullenrich.com/api/v2/contact/enrich/bulk', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.FULLENRICH_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Motakaro',
      webhook_url: `${deployment.CONVEX_SITE_URL}/fullenrich-sync`,
      data: [{ ...contact, enrich_fields: fields.map((field) => enrichFields[field]), custom: { person_id: personId } }]
    })
  });
  if (response.status === 402) throw new ConvexError('Not enough credits.');
  if (!response.ok) throw new Error(`FullEnrich failed with ${response.status}: ${await response.text()}`);
}
