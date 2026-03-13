"use client";

import { useCertificateStore } from "@/store/certificate-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export function CompaniesEditor() {
  const { companies, updateCompany } = useCertificateStore();
  const { toast } = useToast();

  const handleSave = (id: string, field: string, value: string | string[]) => {
    if (field === "phoneNumbers") {
      const arr = typeof value === "string" ? value.split(",").map((s) => s.trim()) : value;
      updateCompany(id, { phoneNumbers: arr });
    } else {
      updateCompany(id, { [field]: value });
    }
    toast({ title: "Saved", description: "Company updated." });
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-w-0">
      {companies.map((c) => (
        <Card key={c.id} className="min-w-0 overflow-hidden">
          <CardHeader className="pb-2 px-3 sm:px-6">
            <h3 className="font-semibold text-sm sm:text-base truncate">{c.name}</h3>
          </CardHeader>
          <CardContent className="space-y-4 px-3 sm:px-6 pb-4 sm:pb-6">
            <div className="grid gap-2">
              <Label>Name</Label>
              <Input
                defaultValue={c.name}
                onBlur={(e) => handleSave(c.id, "name", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Address</Label>
              <Input
                defaultValue={c.address}
                onBlur={(e) => handleSave(c.id, "address", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Email</Label>
              <Input
                type="email"
                defaultValue={c.email}
                onBlur={(e) => handleSave(c.id, "email", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Phone numbers (comma-separated)</Label>
              <Input
                defaultValue={c.phoneNumbers?.join(", ")}
                onBlur={(e) => handleSave(c.id, "phoneNumbers", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Signature label</Label>
              <Input
                defaultValue={c.signatureLabel}
                onBlur={(e) => handleSave(c.id, "signatureLabel", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Primary color (hex)</Label>
              <Input
                type="text"
                defaultValue={c.primaryColor ?? "#1e3a5f"}
                onBlur={(e) => handleSave(c.id, "primaryColor", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Logo URL (optional)</Label>
              <Input
                placeholder="https://..."
                defaultValue={c.logo}
                onBlur={(e) => handleSave(c.id, "logo", e.target.value)}
              />
              {c.logo && (
                <img
                  src={c.logo}
                  alt="Logo"
                  className="h-12 w-auto object-contain border rounded p-1"
                />
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
