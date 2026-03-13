"use client";

import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const A4_WIDTH_PX = 794; // 210mm at 96dpi

export async function getCertificatePdfBlob(element: HTMLElement): Promise<Blob> {
  const clone = element.cloneNode(true) as HTMLElement;
  // Force dimensions so clone layout matches A4
  (clone as HTMLElement).style.width = "210mm";
  (clone as HTMLElement).style.minWidth = "210mm";
  (clone as HTMLElement).style.flexShrink = "0";

  const wrapper = document.createElement("div");
  wrapper.style.cssText = [
    "position: fixed;",
    "left: -9999px;",
    "top: 0;",
    "width: " + A4_WIDTH_PX + "px;",
    "visibility: visible;",
    "z-index: 9999;",
  ].join(" ");
  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  // Allow layout to settle before capture
  await new Promise((r) => requestAnimationFrame(r));
  await new Promise((r) => setTimeout(r, 50));

  const canvas = await html2canvas(clone, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    width: A4_WIDTH_PX,
  });

  wrapper.remove();

  const imgData = canvas.toDataURL("image/png", 1.0);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * pageWidth) / canvas.width;

  if (imgHeight > pageHeight) {
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, pageHeight);
  } else {
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
  }

  return pdf.output("blob");
}

export async function exportCertificateToPdf(
  element: HTMLElement,
  filename = "purity-certificate.pdf"
) {
  const blob = await getCertificatePdfBlob(element);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
