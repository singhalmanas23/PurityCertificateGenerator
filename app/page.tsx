"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCertificateStore } from "@/store/certificate-store";
import { CertificateForm } from "@/components/forms/certificate-form";
import { CertificatePreview } from "@/components/certificate/certificate-preview";
import { DraftsAndHistory } from "@/components/certificate/drafts-and-history";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";

export default function HomePage() {
  const hydrate = useCertificateStore((s) => s.hydrate);
  const isLoading = useCertificateStore((s) => s.isLoading);
  const loadError = useCertificateStore((s) => s.loadError);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="min-h-screen bg-slate-50 min-w-0 overflow-x-hidden">
      {loadError && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-sm text-amber-900 text-center">
          {loadError} — Using default data. Add MONGODB_URI in .env.local for persistence.
        </div>
      )}
      {isLoading && (
        <div className="absolute inset-0 bg-white/60 z-30 flex items-center justify-center">
          <p className="text-sm text-slate-600">Loading...</p>
        </div>
      )}
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur no-print">
        <div className="w-full max-w-[100vw] mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 min-w-0">
          <h1 className="text-base sm:text-lg md:text-xl font-semibold text-slate-800 truncate min-w-0">
            Purity Certificate Generator
          </h1>
          <Button variant="outline" size="sm" asChild className="shrink-0">
            <Link href="/admin" className="flex items-center gap-1.5 sm:gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Master Data</span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="w-full max-w-[100vw] mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          <div className="space-y-4 min-w-0">
            <CertificateForm />
            <DraftsAndHistory />
          </div>
          <div className="space-y-4 min-w-0">
            <div className="lg:sticky lg:top-24">
              <CertificatePreview />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
