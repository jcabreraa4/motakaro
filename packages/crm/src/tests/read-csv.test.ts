import { describe, expect, it } from 'vitest';

import { companyColumns } from '../utils/companies-data';
import { personColumns } from '../utils/people-data';
import { matchColumns, readCsv } from '../utils/read-csv';

const read = (data: BlobPart) => readCsv(new File([data], 'people.csv'));

describe('read csv', () => {
  it('reads the files of Excel and of other tools', async () => {
    const latin = new Uint8Array([...'Nombre;Compañía\nJosé;"Acme; S.L."\n;\n'].map((letter) => letter.charCodeAt(0)));
    await expect(read(latin)).resolves.toMatchObject({ columns: ['Nombre', 'Compañía'], rows: [{ Nombre: 'José', Compañía: 'Acme; S.L.' }] });
    await expect(read('\ufeffName,Note\r\nAna,"Two\nlines"\r\n')).resolves.toMatchObject({ columns: ['Name', 'Note'], rows: [{ Name: 'Ana', Note: 'Two\nlines' }] });
  });

  it('finds the column of each field', () => {
    expect(matchColumns(personColumns, ['First Name', 'Last Name', 'Title', 'Company', 'Company Website', 'Work Email', 'Person Linkedin Url', 'Company Linkedin Url'])).toEqual({
      name: 'First Name',
      surname: 'Last Name',
      role: 'Title',
      company: 'Company',
      website: 'Company Website',
      email: 'Work Email',
      linkedin: 'Person Linkedin Url'
    });
    expect(matchColumns(personColumns, ['Correo electrónico', 'Teléfono', 'Nombre', 'Apellidos', 'Empresa', 'Cargo'])).toEqual({ name: 'Nombre', surname: 'Apellidos', role: 'Cargo', email: 'Correo electrónico', phone: 'Teléfono', company: 'Empresa' });
    expect(matchColumns(companyColumns, ['Company Name', 'Domain', '# Employees', 'Company Linkedin Url', 'Sector'])).toEqual({ name: 'Company Name', website: 'Domain', size: '# Employees', linkedin: 'Company Linkedin Url', industry: 'Sector' });
  });
});
