"use client";

import type { CertificateFormData, Company } from "@/types";
import { formatDateForCertificate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Mail, Phone } from "lucide-react";

type CertificateDocumentProps = {
  formData: CertificateFormData;
  company: Company | undefined;
  /** Resolved intro paragraph (template interpolated with gas name, invoice, etc.) */
  resolvedIntro: string;
  className?: string;
  /** When true, used for print/PDF - no interactive styles */
  forPrint?: boolean;
};

export function CertificateDocument({
  formData,
  company,
  resolvedIntro,
  className,
  forPrint = false,
}: CertificateDocumentProps) {
  const primaryColor = company?.primaryColor ?? "#1e3a5f";

  return (
    <div
      id="certificate-print-area"
      className={cn(
        "bg-white text-gray-900 shadow-lg shrink-0",
        "min-h-[297mm]",
        forPrint && "shadow-none",
        className
      )}
      style={{
        width: "210mm",
        minWidth: "210mm",
        minHeight: "297mm",
      }}
    >
      <article className="p-10 md:p-12 print:p-10 flex flex-col min-h-[297mm] box-border">
        {/* Header: two rows so nothing overlaps in PDF - row1: logo + name + contact, row2: address */}
        <header className="border-b border-gray-200 pb-4 mb-6">
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between gap-6">
              <div className="w-20 flex-shrink-0">
                {company?.logo ? (
                  <img
                    src={company.logo}
                    alt=""
                    className="h-11 w-auto object-contain"
                  />
                ) : null}
              </div>
              <h1
                className="flex-1 text-center text-xl font-bold leading-tight"
                style={{ color: primaryColor }}
              >
                {company?.name ?? "Company Name"}
              </h1>
              <div className="w-48 flex-shrink-0 flex flex-col items-end justify-center text-sm text-gray-600 gap-0.5">
                {company?.email && (
                  <div className="flex items-center gap-1.5">
                    <span>{company.email}</span>
                  </div>
                )}
                {company?.phoneNumbers?.map((p) => (
                  <div key={p} className="flex items-center gap-1.5">
                    <span>{p}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-center text-sm text-gray-600 w-full">
              {company?.address}
            </p>
          </div>
        </header>

        {/* Title strip */}
        <div
          className="py-3 px-4 rounded-md border text-center font-semibold text-lg mb-4"
          style={{
            backgroundColor: `${primaryColor}10`,
            borderColor: `${primaryColor}40`,
            color: primaryColor,
          }}
        >
          Purity Certificate
        </div>

        {/* Date - display as DD-MM-YYYY */}
        <p className="text-sm font-semibold text-gray-800 mb-6">
          Date:{" "}
          {formData.date
            ? formData.date.includes("-") && formData.date.length === 10
              ? formatDateForCertificate(formData.date)
              : formData.date
            : formatDateForCertificate(new Date().toISOString().slice(0, 10))}
        </p>

        <hr className="border-gray-300 mb-6" />

        {/* Customer block */}
        <div className="mb-6">
          <p
            className="font-bold text-lg mb-1"
            style={{ color: primaryColor }}
          >
            {formData.customerName || "Customer Name"}
          </p>
          <p className="text-sm text-gray-700" style={{ wordBreak: "keep-all" }}>
            {formData.customerAddress || "Customer Address"}
          </p>
        </div>

        <p className="text-sm text-gray-700 mb-4">Dear Sir,</p>

        {/* Body paragraph - same size as rest of body text */}
        <p className="text-sm text-gray-800 leading-relaxed mb-6">
          {resolvedIntro}
        </p>

        {/* Table */}
        <div className="border border-gray-300 rounded overflow-hidden mb-6">
          <table className="w-full text-sm border-collapse table-fixed">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="border-r border-gray-300 py-2 px-3 text-left font-semibold w-12">
                  S.No
                </th>
                <th className="border-r border-gray-300 py-2 px-3 text-left font-semibold break-words w-2/5">
                  Elementary Gases
                </th>
                <th className="py-2 px-3 text-left font-semibold break-words">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {formData.rows?.map((row, idx) => (
                <tr key={row.id} className="border-b border-gray-200 last:border-b-0">
                  <td className="border-r border-gray-200 py-2 px-3">{idx + 1}</td>
                  <td className="border-r border-gray-200 py-2 px-3 font-medium break-words">
                    {row.name}
                  </td>
                  <td className="py-2 px-3 break-words">{row.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {formData.remarks && (
          <p className="text-sm text-gray-600 mb-6">
            <span className="font-medium">Remarks:</span> {formData.remarks}
          </p>
        )}

        <div className="flex items-center justify-center gap-4 py-2">
          <span className="flex-1 border-b border-gray-300" />
          <span className="text-sm font-semibold text-gray-600 shrink-0">— END —</span>
          <span className="flex-1 border-b border-gray-300" />
        </div>

        <p className="text-sm text-gray-600 mb-8">
          (Report if any errors are found in this certificate)
        </p>

        {/* Closing */}
        <div className="mt-auto text-right">
          <p className="text-sm text-gray-700 mb-1">Thanks &amp; Regards,</p>
          <p
            className="font-bold text-base"
            style={{ color: primaryColor }}
          >
            {formData.signatoryOverride || company?.signatureLabel || company?.name}
          </p>
          <div className="mt-8 border-b border-gray-400 w-48 ml-auto" aria-hidden />
        </div>
      </article>
    </div>
  );
}
