import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

import { UploadIcon } from 'lucide-react';
import { toast } from 'sonner';

import { type CsvFile, type ImportField, matchColumns, readCsv } from '@workspace/crm/utils/read-csv';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { FileDropzone } from '@workspace/ui/components/custom/file-dropzone';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@workspace/ui/components/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Spinner } from '@workspace/ui/components/spinner';

const batchSize = 100; // Written Together by Convex
const maxRows = 10000;
const empty = 'none';

interface ImportDialogProps<Key extends string> {
  title: string; // Plural Name of the Records
  fields: readonly (ImportField & { key: Key })[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (records: ({ name: string } & Partial<Record<Key, string>>)[]) => Promise<number>; // Returns How Many Are New
}

// Creates Records From a File, After Choosing What Each Column Is
export function ImportDialog<Key extends string>({ title, fields, open, onOpenChange, onImport }: ImportDialogProps<Key>) {
  const [file, setFile] = useState<CsvFile>();
  const [columns, setColumns] = useState<Record<string, string>>({}); // By Field
  const [progress, setProgress] = useState<number>();

  const loading = progress !== undefined;
  const noun = title.toLowerCase();
  const records = columns.name ? (file?.rows ?? []).filter((row) => row[columns.name!]?.trim()) : [];

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: false,
    accept: { 'text/csv': ['.csv'] },
    onDrop: ([file]) => (file ? handleFile(file) : toast.error('Only CSV files.'))
  });

  async function handleFile(file: File) {
    const csv = await readCsv(file);
    if (!csv.rows.length) return void toast.error('The file is empty.');
    if (csv.rows.length > maxRows) return void toast.error(`Up to ${maxRows.toLocaleString('en-US')} rows.`);
    setFile(csv);
    setColumns(matchColumns(fields, csv.columns));
  }

  function handleOpen(value: boolean) {
    if (loading) return;
    onOpenChange(value);
    if (!value) setFile(undefined);
  }

  async function handleImport() {
    const rows = records.map((row) =>
      Object.fromEntries(
        Object.entries(columns)
          .filter(([, column]) => column)
          .map(([key, column]) => [key, row[column] ?? ''])
      )
    );

    // Import in Parts, the Ones Already Saved Are Skipped When Trying Again
    try {
      let created = 0;
      for (let index = 0; index < rows.length; index += batchSize) {
        setProgress(Math.floor((index / rows.length) * 100));
        created += await onImport(rows.slice(index, index + batchSize) as Parameters<typeof onImport>[0]);
      }

      // Show Result
      const skipped = file!.rows.length - created;
      toast.success(`${created} ${noun} imported${skipped ? `, ${skipped} skipped` : ''}.`);
      onOpenChange(false);
      setFile(undefined);
    } catch (error) {
      showConvexError(error);
    }
    setProgress(undefined);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpen}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import {title}</DialogTitle>
          <DialogDescription>{file ? `Choose the column of each field. The ${noun} that already exist are skipped.` : 'From a CSV file of Excel, Google Sheets or any other tool.'}</DialogDescription>
        </DialogHeader>
        {file ? (
          <div className="flex max-h-96 flex-col gap-1 overflow-y-auto">
            {fields.map(({ key, label }) => (
              <DetailRow
                key={key}
                label={label}
              >
                <Select
                  disabled={loading}
                  value={columns[key] || empty}
                  onValueChange={(column) => setColumns((columns) => ({ ...columns, [key]: column === empty ? '' : column }))}
                >
                  <SelectTrigger
                    aria-label={label}
                    className="w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={empty}>None</SelectItem>
                    {file.columns.map((column) => (
                      <SelectItem
                        key={column}
                        value={column}
                      >
                        {column}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </DetailRow>
            ))}
          </div>
        ) : (
          <FileDropzone
            isDragActive={isDragActive}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
          />
        )}
        {file && (
          <DialogFooter>
            <Button
              disabled={loading || !records.length}
              className="w-full"
              onClick={handleImport}
            >
              {loading ? <Spinner /> : <UploadIcon />}
              {loading ? `Importing ${progress}%` : `Import ${records.length} ${title}`}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
