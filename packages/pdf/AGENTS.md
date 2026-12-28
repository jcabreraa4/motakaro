# Packages > PDF

The PDF documents that the apps generate, like the invoices.

## Structure

- `src/components/pdf` has the components of [pdfcn](https://www.pdfcn.dev), copied without changes. More are added from this package with `bunx shadcn add @pdfcn/takumi/<name>`.
- `src/documents` has our own documents, made with them, and each one has its `render` file in `src`.

## Patterns

- A document receives its data in the props, already read.
- The engine is heavy, so the `render` file is imported only when someone asks for the PDF.
