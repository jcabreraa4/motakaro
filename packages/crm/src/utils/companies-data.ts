import type { ImportField } from '@workspace/crm/utils/read-csv';

export const companyFields = [
  { key: 'website', label: 'Website', placeholder: 'website.com' },
  { key: 'industry', label: 'Industry', placeholder: 'Software' },
  { key: 'size', label: 'Size', placeholder: '11-50' },
  { key: 'country', label: 'Country', placeholder: 'Spain' },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/username' }
] as const;

export const companyColumns = [
  { key: 'name', label: 'Name', names: ['company', 'company name', 'name', 'empresa', 'compania', 'nombre'] },
  { key: 'website', label: 'Website', names: ['website', 'company website', 'domain', 'web', 'dominio'] },
  { key: 'industry', label: 'Industry', names: ['industry', 'sector', 'industria'] },
  { key: 'size', label: 'Size', names: ['size', 'employees', 'company size', 'headcount', 'empleados'] },
  { key: 'country', label: 'Country', names: ['country', 'company country', 'pais'] },
  { key: 'phone', label: 'Phone', names: ['phone', 'company phone', 'telefono'] },
  { key: 'linkedin', label: 'LinkedIn', names: ['linkedin', 'company linkedin url', 'linkedin url'] },
  { key: 'note', label: 'Note', names: ['note', 'notes', 'nota', 'notas'] }
] as const satisfies ImportField[];
