import { KeyValue } from '@workspace/pdf/components/pdf/key-value/key-value';
import { PageFooter } from '@workspace/pdf/components/pdf/page-footer/page-footer';
import { PageHeader } from '@workspace/pdf/components/pdf/page-header/page-header';
import { Section } from '@workspace/pdf/components/pdf/section/section';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@workspace/pdf/components/pdf/table/table';
import { Text } from '@workspace/pdf/components/pdf/text/text';
import { PdfcnThemeProvider, usePdfcnTheme } from '@workspace/pdf/components/pdf/theme-provider';
import { Document, Page, View } from '@workspace/pdf/lib/pdf-primitives';

// From pdfcn Invoice

export interface InvoiceDocumentProps {
  id: string;
  date: string;
  name: string;
  amount: string;
  status: string;
  organization: string;
  website?: string;
}

function InvoiceContent({ id, date, name, amount, status, organization, website }: InvoiceDocumentProps) {
  const { colors, spacing } = usePdfcnTheme();

  const label = { color: colors.primary, fontSize: 8, fontWeight: 'bold', letterSpacing: 0.8, marginBottom: 4 };

  return (
    <Document title={`Invoice ${id}`}>
      <Page style={{ backgroundColor: colors.background, boxSizing: 'border-box', minHeight: 841, padding: spacing.page.marginTop, position: 'relative' }}>
        <PageHeader
          variant="minimal"
          title="Motakaro"
          subtitle="motakaro.com"
          style={{ borderBottomColor: colors.border, borderBottomWidth: 1 }}
        />
        <View style={{ flexDirection: 'row', marginBottom: spacing.sectionGap }}>
          <View style={{ paddingRight: 20, width: '50%' }}>
            <Text
              noMargin
              transform="uppercase"
              style={label}
            >
              Bill To
            </Text>
            <Text
              noMargin
              variant="sm"
            >
              {organization}
            </Text>
            {website && (
              <Text
                noMargin
                variant="xs"
                color="mutedForeground"
              >
                {website}
              </Text>
            )}
          </View>
          <View style={{ width: '50%' }}>
            <Text
              noMargin
              transform="uppercase"
              style={label}
            >
              Invoice Details
            </Text>
            <KeyValue
              size="sm"
              items={[
                { key: 'Date', value: date },
                { key: 'Status', value: status }
              ]}
            />
          </View>
        </View>
        <Table variant="compact">
          <TableHeader>
            <TableRow header>
              <TableCell>Description</TableCell>
              <TableCell align="right">Amount</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>{name}</TableCell>
              <TableCell align="right">{amount}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Section
          noWrap
          style={{ flexDirection: 'row', marginTop: 20 }}
        >
          <View style={{ flex: 1 }} />
          <View style={{ width: 240 }}>
            <KeyValue
              size="sm"
              items={[{ key: 'Total', value: amount, keyStyle: { fontSize: 12, fontWeight: 'bold' }, valueStyle: { color: colors.primary, fontSize: 13, fontWeight: 'bold' } }]}
            />
          </View>
        </Section>
        <PageFooter
          sticky
          pagePadding={25}
          leftText={`Invoice ${id}`}
          rightText="Page 1 of 1"
        />
      </Page>
    </Document>
  );
}

export function InvoiceDocument(props: InvoiceDocumentProps) {
  return (
    <PdfcnThemeProvider>
      <InvoiceContent {...props} />
    </PdfcnThemeProvider>
  );
}
