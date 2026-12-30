import { ScanTextIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { getReadError, readableTypes } from '@workspace/backend/utils/uploads';
import { useWorkflow } from '@workspace/layout/hooks/use-workflow';
import { Button } from '@workspace/ui/components/button';
import { MediaPicker } from '@workspace/ui/components/custom/media-picker';
import { Spinner } from '@workspace/ui/components/spinner';

import type { InvoiceInfo } from '@/components/invoices/invoices-fields';
import { useMedia } from '@/hooks/use-media';

interface InvoicesScanProps {
  onScan: (fields: Partial<InvoiceInfo>) => void;
}

// Fills the Fields
export function InvoicesScan({ onScan }: InvoicesScanProps) {
  const media = useMedia();
  const { runWorkflow, loading } = useWorkflow(api.workflows.invoices.scan);

  async function handleScan(source: Parameters<typeof runWorkflow>[0]['source']) {
    await runWorkflow({ source }, ({ amount, ...fields }) => {
      onScan({ ...fields, ...(amount ? { amount: amount.toFixed(2) } : {}) });
      if (amount) toast.success('Document read successfully.');
      else toast.warning('Amount not found.');
    });
  }

  // Read Without Saving
  async function handleUpload(file: File) {
    const error = getReadError(file);
    if (error) toast.error(error);
    else await handleScan({ type: file.type, data: await file.arrayBuffer() });
  }

  return (
    <MediaPicker
      {...media}
      types={readableTypes}
      hasCamera
      onUpload={handleUpload}
      onSelect={(id) => handleScan({ id: id as Id<'multimedia'> })}
      renderTrigger={() => (
        <Button
          variant="outline"
          disabled={loading}
        >
          {loading ? <Spinner /> : <ScanTextIcon />}
          Scan Document
        </Button>
      )}
    />
  );
}
