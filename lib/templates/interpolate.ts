/**
 * Template interpolation: replace {{key}} placeholders with values.
 */

export type InterpolationVars = Record<string, string | undefined>;

const PLACEHOLDER_REGEX = /\{\{(\w+)\}\}/g;

export function interpolate(template: string, vars: InterpolationVars): string {
  return template.replace(PLACEHOLDER_REGEX, (_, key: string) => {
    const value = vars[key];
    return value !== undefined && value !== null ? String(value) : `{{${key}}}`;
  });
}

export function buildCertificateVars(params: {
  gasName: string;
  purityStatement: string;
  invoiceNumber: string;
  customerName: string;
  date: string;
  certificateNumber?: string;
}): InterpolationVars {
  return {
    gasName: params.gasName,
    purityStatement: params.purityStatement,
    invoiceNumber: params.invoiceNumber,
    customerName: params.customerName,
    date: params.date,
    certificateNumber: params.certificateNumber ?? "",
  };
}
