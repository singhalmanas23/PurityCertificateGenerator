"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCertificateStore } from "@/store/certificate-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building2, FlaskConical, Users } from "lucide-react";
import { CompaniesEditor } from "@/components/master-data/companies-editor";
import { GasesEditor } from "@/components/master-data/gases-editor";
import { CustomersEditor } from "@/components/master-data/customers-editor";

type Tab = "companies" | "customers" | "gases";

export default function AdminPage() {
  const hydrate = useCertificateStore((s) => s.hydrate);
  const [tab, setTab] = useState<Tab>("customers");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="min-h-screen bg-slate-50 min-w-0 overflow-x-hidden">
      <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
        <div className="w-full max-w-[100vw] mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Button variant="ghost" size="sm" asChild className="shrink-0">
              <Link href="/" className="flex items-center gap-1.5 sm:gap-2">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </Link>
            </Button>
            <h1 className="text-base sm:text-lg md:text-xl font-semibold text-slate-800 truncate">
              Master Data
            </h1>
          </div>
        </div>
      </header>

      <main className="w-full max-w-[100vw] mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 max-w-4xl min-w-0">
        <div className="flex gap-1.5 sm:gap-2 mb-4 sm:mb-6 flex-wrap">
          <Button
            variant={tab === "companies" ? "default" : "outline"}
            size="sm"
            className="text-xs sm:text-sm"
            onClick={() => setTab("companies")}
          >
            <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            Companies
          </Button>
          <Button
            variant={tab === "customers" ? "default" : "outline"}
            size="sm"
            className="text-xs sm:text-sm"
            onClick={() => setTab("customers")}
          >
            <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            Customers / Parties
          </Button>
          <Button
            variant={tab === "gases" ? "default" : "outline"}
            size="sm"
            className="text-xs sm:text-sm"
            onClick={() => setTab("gases")}
          >
            <FlaskConical className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            Gas templates
          </Button>
        </div>

        {tab === "companies" && (
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="px-3 sm:px-6">
              <CardTitle className="text-base sm:text-lg">Companies</CardTitle>
              <p className="text-sm text-muted-foreground">
                Edit company details, logo, and signature label.
              </p>
            </CardHeader>
            <CardContent className="px-3 sm:px-6">
              <CompaniesEditor />
            </CardContent>
          </Card>
        )}

        {tab === "customers" && (
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="px-3 sm:px-6">
              <CardTitle className="text-base sm:text-lg">Customers / Parties</CardTitle>
              <p className="text-sm text-muted-foreground">
                Add and edit the list of parties that appear in the dropdown (e.g. Selquet, Shreya Lifesciences).
              </p>
            </CardHeader>
            <CardContent className="px-3 sm:px-6">
              <CustomersEditor />
            </CardContent>
          </Card>
        )}

        {tab === "gases" && (
          <Card className="min-w-0 overflow-hidden">
            <CardHeader className="px-3 sm:px-6">
              <CardTitle className="text-base sm:text-lg">Gas templates</CardTitle>
              <p className="text-sm text-muted-foreground">
                Create and edit gas types, purity text, and table rows.
              </p>
            </CardHeader>
            <CardContent className="px-3 sm:px-6">
              <GasesEditor />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
