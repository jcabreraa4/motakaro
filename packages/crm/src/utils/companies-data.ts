import type { ImportField } from '@workspace/crm/utils/read-csv';

// Main Ones on Mobile
export const companyFields = [
  { key: 'website', label: 'Website', placeholder: 'https://example.com', isMain: true },
  { key: 'industry', label: 'Industry', placeholder: 'Software', isMain: false },
  { key: 'size', label: 'Size', placeholder: '11-50', isMain: false },
  { key: 'country', label: 'Country', placeholder: 'Spain', isMain: false },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567', isMain: true },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/username', isMain: false }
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
