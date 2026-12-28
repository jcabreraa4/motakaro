import { env as deployment } from './_generated/server';
import { env } from './env';

const apiUrl = 'https://app.fullenrich.com/api/v2';

// Only Charged When They Are Found, 1 Credit for an Email and 10 for a Phone
const enrichFields = { email: 'contact.work_emails', phone: 'contact.phones' };

export type EnrichField = keyof typeof enrichFields;

// Without a LinkedIn They Need the Whole Name and the Company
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

async function request<Result>(path: string, body?: object): Promise<Result> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${env.FULLENRICH_API_KEY}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`FullEnrich failed with ${response.status}: ${await response.text()}`);
  return (await response.json()) as Result;
}

// The Result Arrives Through the Webhook
export async function startEnrichment(personId: string, contact: EnrichContact, fields: EnrichField[]) {
  await request('/contact/enrich/bulk', {
    name: 'Motakaro',
    webhook_url: `${deployment.CONVEX_SITE_URL}/fullenrich-sync`,
    data: [{ ...contact, enrich_fields: fields.map((field) => enrichFields[field]), custom: { person_id: personId } }]
  });
}

export async function obtainCredits() {
  const { balance } = await request<{ balance: number }>('/account/credits');
  return balance;
}
