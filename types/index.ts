/**
 * Purity Certificate Generator - Type definitions
 */

export type Company = {
  id: string;
  name: string;
  address: string;
  email: string;
  phoneNumbers: string[];
  logo?: string;
  signatureLabel?: string;
  footerName?: string;
  primaryColor?: string;
  headerStyle?: "centered" | "left" | "split";
};

/** Predefined customer/party for quick selection on the certificate form */
export type Customer = {
  id: string;
  name: string;
  address: string;
};

export type GasRow = {
  id: string;
  name: string;
  quantity: string;
};

export type GasTemplate = {
  id: string;
  gasKey: string;
  gasName: string;
  productLabel?: string;
  purityStatement: string;
  introTemplate: string;
  rows: GasRow[];
  notes?: string;
  alternateWording?: string;
};

export type CertificateFormData = {
  companyId: string;
  invoiceNumber: string;
  certificateNumber?: string;
  date: string;
  customerName: string;
  customerAddress: string;
  gasTemplateId: string;
  purityStatement: string;
  introParagraph: string;
  rows: GasRow[];
  remarks?: string;
  signatoryOverride?: string;
};

export type CertificateDraft = CertificateFormData & {
  id: string;
  savedAt: string;
};

export type CertificateHistoryItem = {
  id: string;
  savedAt: string;
  customerName: string;
  invoiceNumber: string;
  gasName: string;
  data: CertificateFormData;
};
