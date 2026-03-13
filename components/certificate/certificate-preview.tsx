"use client";

import { useRef, useState, useEffect } from "react";
import { useCertificateStore } from "@/store/certificate-store";
import { interpolate } from "@/lib/templates/interpolate";
import { CertificateDocument } from "./certificate-document";
import { exportCertificateToPdf, getCertificatePdfBlob } from "@/lib/pdf/export-pdf";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Download, Printer, RotateCcw, Save, Copy, Share2, MessageCircle } from "lucide-react";

const A4_WIDTH_PX = 794; // 210mm at 96dpi

export function CertificatePreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const certificateRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { formData, companies, gasTemplates, setFormData, resetForm, saveDraft, addToHistory } =
    useCertificateStore();
  const { toast } = useToast();

  const company = companies.find((c) => c.id === formData.companyId);
  const gasTemplate = gasTemplates.find((g) => g.id === formData.gasTemplateId);

  const resolvedIntro = formData.introParagraph
    ? interpolate(formData.introParagraph, {
        gasName: gasTemplate?.gasName ?? formData.purityStatement,
        purityStatement: formData.purityStatement,
        invoiceNumber: formData.invoiceNumber,
        customerName: formData.customerName,
        date: formData.date,
        certificateNumber: formData.certificateNumber ?? "",
      })
    : "";

  const getCertElement = () =>
    certificateRef.current?.querySelector("#certificate-print-area") ?? certificateRef.current;

  const getFilename = () => {
    const name = formData.customerName?.replace(/\s+/g, "-") || "certificate";
    return `purity-certificate-${name}-${formData.invoiceNumber || "draft"}.pdf`;
  };

  const handleDownloadPdf = async () => {
    const certEl = getCertElement();
    if (!certEl) return;
    try {
      await exportCertificateToPdf(certEl as HTMLElement, getFilename());
      addToHistory(formData);
      toast({ title: "PDF downloaded", description: "Certificate saved successfully.", variant: "success" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to generate PDF.", variant: "destructive" });
    }
  };

  const handleShare = async () => {
    const certEl = getCertElement();
    if (!certEl) return;
    try {
      const blob = await getCertificatePdfBlob(certEl as HTMLElement);
      const file = new File([blob], getFilename(), { type: "application/pdf" });
      const canShareFiles =
        typeof navigator.share === "function" &&
        (typeof navigator.canShare !== "function" || navigator.canShare({ files: [file] }));
      if (canShareFiles) {
        await navigator.share({
          title: "Purity Certificate",
          text: `Purity Certificate - ${formData.customerName} (Invoice ${formData.invoiceNumber})`,
          files: [file],
        });
        addToHistory(formData);
        toast({ title: "Shared", description: "Certificate shared successfully.", variant: "success" });
      } else {
        await exportCertificateToPdf(certEl as HTMLElement, getFilename());
        toast({
          title: "PDF downloaded",
          description: "Share not available on this device. PDF downloaded – you can attach it in WhatsApp or other apps.",
          variant: "success",
        });
      }
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      toast({ title: "Error", description: "Failed to share. Try downloading and sending manually.", variant: "destructive" });
    }
  };

  const handleWhatsApp = async () => {
    const certEl = getCertElement();
    if (!certEl) return;
    const firstPhone = company?.phoneNumbers?.[0];
    const phoneDigits = firstPhone ? firstPhone.replace(/\D/g, "") : "";
    const message = encodeURIComponent(
      `Please find the Purity Certificate attached.${formData.customerName ? ` (${formData.customerName})` : ""}${formData.invoiceNumber ? ` Invoice: ${formData.invoiceNumber}` : ""}`
    );
    try {
      await exportCertificateToPdf(certEl as HTMLElement, getFilename());
      addToHistory(formData);
      if (phoneDigits) {
        window.open(`https://wa.me/${phoneDigits}?text=${message}`, "_blank", "noopener");
        toast({
          title: "PDF downloaded",
          description: "Opening WhatsApp. Attach the downloaded PDF to send the certificate.",
          variant: "success",
        });
      } else {
        toast({
          title: "PDF downloaded",
          description: "Attach the PDF in WhatsApp to send. Add company phone in Master Data to open WhatsApp directly next time.",
          variant: "success",
        });
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to generate PDF.", variant: "destructive" });
    }
  };

  const handlePrint = () => {
    window.print();
    addToHistory(formData);
    toast({ title: "Print", description: "Certificate sent to print." });
  };

  const handleReset = () => {
    if (window.confirm("Reset form? Unsaved changes will be lost.")) {
      resetForm();
      toast({ title: "Form reset", description: "All fields cleared." });
    }
  };

  const handleSaveDraft = () => {
    saveDraft();
    toast({ title: "Draft saved", description: "Saved to local storage.", variant: "success" });
  };

  const handleDuplicate = () => {
    setFormData({
      certificateNumber: undefined,
      invoiceNumber: "",
    });
    toast({ title: "Duplicated", description: "Edit invoice number and save as new certificate." });
  };

  // Scale certificate to fit container (no horizontal scroll)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateScale = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      const s = Math.min(1, width / A4_WIDTH_PX);
      setScale(s);
    };
    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex flex-col gap-3 sm:gap-4 no-print w-full min-w-0">
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        <Button onClick={handleDownloadPdf} size="sm" className="text-xs sm:text-sm">
          <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Download PDF
        </Button>
        <Button variant="outline" onClick={handleShare} size="sm" className="text-xs sm:text-sm">
          <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Share
        </Button>
        <Button variant="outline" onClick={handleWhatsApp} size="sm" className="text-xs sm:text-sm">
          <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          WhatsApp
        </Button>
        <Button variant="outline" onClick={handlePrint} size="sm" className="text-xs sm:text-sm">
          <Printer className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Print
        </Button>
        <Button variant="outline" onClick={handleSaveDraft} size="sm" className="text-xs sm:text-sm">
          <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Save Draft
        </Button>
        <Button variant="outline" onClick={handleDuplicate} size="sm" className="text-xs sm:text-sm">
          <Copy className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Duplicate
        </Button>
        <Button variant="ghost" onClick={handleReset} size="sm" className="text-xs sm:text-sm">
          <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
          Reset
        </Button>
      </div>
      <div
        ref={containerRef}
        className="w-full border border-gray-200 rounded-lg overflow-hidden bg-white print:border-0 print:shadow-none min-h-[240px] sm:min-h-[300px] md:min-h-[360px] flex items-start justify-center"
      >
        <div
          ref={certificateRef}
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top center",
            width: A4_WIDTH_PX,
            flexShrink: 0,
          }}
        >
          <CertificateDocument
            formData={formData}
            company={company}
            resolvedIntro={resolvedIntro}
            forPrint={false}
          />
        </div>
      </div>
    </div>
  );
}
