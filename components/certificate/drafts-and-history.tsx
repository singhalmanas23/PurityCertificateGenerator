"use client";

import { useCertificateStore } from "@/store/certificate-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { FileText, History, Download, Upload } from "lucide-react";
import { useRef } from "react";
import type { CertificateFormData } from "@/types";

export function DraftsAndHistory() {
  const { drafts, history, loadDraft, loadFromHistory, clearHistory, formData } =
    useCertificateStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(formData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `certificate-${formData.customerName?.replace(/\s+/g, "-") || "export"}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "Certificate data exported as JSON." });
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as CertificateFormData;
        loadDraft(data);
        toast({ title: "Imported", description: "Certificate data loaded." });
      } catch {
        toast({ title: "Error", description: "Invalid JSON file.", variant: "destructive" });
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-4 w-full min-w-0">
      <div className="flex gap-1.5 sm:gap-2 flex-wrap">
        <Button variant="outline" size="sm" onClick={handleExportJson} className="text-xs sm:text-sm">
          <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          Export JSON
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          className="text-xs sm:text-sm"
        >
          <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          Import JSON
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleImportJson}
        />
      </div>

      {drafts.length > 0 && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="py-2.5 sm:py-3 px-3 sm:px-6">
            <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Recent drafts
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 px-3 sm:px-6 pb-3">
            <ul className="space-y-1 text-xs sm:text-sm max-h-28 sm:max-h-32 overflow-y-auto">
              {drafts.slice(0, 5).map((d, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="text-left w-full hover:bg-muted px-2 py-1 rounded"
                    onClick={() => {
                      loadDraft(d);
                      toast({ title: "Draft loaded" });
                    }}
                  >
                    {d.customerName || "Unnamed"} — Inv. {d.invoiceNumber || "-"}
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {history.length > 0 && (
        <Card className="min-w-0 overflow-hidden">
          <CardHeader className="py-2.5 sm:py-3 px-3 sm:px-6 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-xs sm:text-sm flex items-center gap-2 min-w-0">
              <History className="h-4 w-4" />
              Certificate history
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm("Clear all history?")) {
                  clearHistory();
                  toast({ title: "History cleared" });
                }
              }}
            >
              Clear
            </Button>
          </CardHeader>
          <CardContent className="pt-0 px-3 sm:px-6 pb-3">
            <ul className="space-y-1 text-xs sm:text-sm max-h-36 sm:max-h-40 overflow-y-auto">
              {history.slice(0, 10).map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    className="text-left w-full hover:bg-muted px-2 py-1 rounded"
                    onClick={() => {
                      loadFromHistory(h);
                      toast({ title: "Loaded from history" });
                    }}
                  >
                    {h.customerName} — {h.gasName} — {new Date(h.savedAt).toLocaleDateString()}
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
