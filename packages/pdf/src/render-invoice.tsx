import init, { render } from 'takumi-pdf/no-init';
import engine from 'takumi-pdf/wasm-url';

import { InvoiceDocument, type InvoiceDocumentProps } from '@workspace/pdf/documents/invoice';

// The Engine Is Heavy, Import This File Only When Needed
export async function renderInvoice(props: InvoiceDocumentProps) {
  await init({ module_or_path: engine });
  const pdf = await render(<InvoiceDocument {...props} />, { size: 'a4', margin: 0, uncoveredText: 'placeholder' });
  return new Blob([new Uint8Array(pdf)], { type: 'application/pdf' });
}
