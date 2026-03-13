"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCertificateStore } from "@/store/certificate-store";
import { createGasRow } from "@/data/gas-templates";
import { generateCertificateNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2 } from "lucide-react";
import { CUSTOMER_OTHER_ID } from "@/data/customers";

const formSchema = z.object({
  companyId: z.string().min(1, "Select company"),
  date: z.string().min(1, "Date required"),
  invoiceNumber: z.string().min(1, "Invoice number required"),
  certificateNumber: z.string().optional(),
  customerName: z.string().min(1, "Customer name required"),
  customerAddress: z.string().min(1, "Address required"),
  gasTemplateId: z.string().min(1, "Select gas type"),
  purityStatement: z.string().min(1, "Purity statement required"),
  introParagraph: z.string().min(1, "Intro required"),
  remarks: z.string().optional(),
  signatoryOverride: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function CertificateForm() {
  const {
    formData,
    setFormData,
    companies,
    gasTemplates,
    customers,
    resetForm,
    formDataVersion,
  } = useCertificateStore();

  const { register, handleSubmit, watch, setValue, reset } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyId: formData.companyId || (companies[0]?.id ?? ""),
      date: formData.date,
      invoiceNumber: formData.invoiceNumber,
      certificateNumber: formData.certificateNumber || generateCertificateNumber(),
      customerName: formData.customerName,
      customerAddress: formData.customerAddress,
      gasTemplateId: formData.gasTemplateId,
      purityStatement: formData.purityStatement,
      introParagraph: formData.introParagraph,
      remarks: formData.remarks,
      signatoryOverride: formData.signatoryOverride,
    },
  });

  const companyId = watch("companyId");
  const gasTemplateId = watch("gasTemplateId");
  const formDataVersionRef = useRef(formDataVersion);

  // Predefined customers (exclude "Other" from store; we add it in UI only)
  const customerOptions = customers.filter((c) => c.id !== CUSTOMER_OTHER_ID);
  const selectedCustomerId =
    customerOptions.find(
      (c) =>
        c.name === formData.customerName && c.address === formData.customerAddress
    )?.id ?? CUSTOMER_OTHER_ID;

  // Default company and certificate number on first load
  useEffect(() => {
    const current = useCertificateStore.getState().formData;
    if (!current.companyId && companies[0]) {
      setValue("companyId", companies[0].id);
      setFormData({ companyId: companies[0].id });
    }
    if (!current.certificateNumber) {
      const num = generateCertificateNumber();
      setValue("certificateNumber", num);
      setFormData({ certificateNumber: num });
    }
  }, []);

  // Sync form -> store on change (keep rows from store)
  useEffect(() => {
    const sub = watch((data) => {
      const current = useCertificateStore.getState().formData;
      setFormData({
        companyId: data.companyId,
        date: data.date,
        invoiceNumber: data.invoiceNumber,
        certificateNumber: data.certificateNumber,
        customerName: data.customerName,
        customerAddress: data.customerAddress,
        gasTemplateId: data.gasTemplateId,
        purityStatement: data.purityStatement,
        introParagraph: data.introParagraph,
        remarks: data.remarks,
        signatoryOverride: data.signatoryOverride,
        rows: current.rows,
      });
    });
    return () => sub.unsubscribe();
  }, [setFormData, watch]);

  // When gas template changes, fill template data (skip when we just loaded a draft/history)
  useEffect(() => {
    const versionChanged = formDataVersion !== formDataVersionRef.current;
    if (versionChanged) formDataVersionRef.current = formDataVersion;
    if (versionChanged) return; // don't overwrite draft/history data
    if (!gasTemplateId) return;
    const template = gasTemplates.find((t) => t.id === gasTemplateId);
    if (!template) return;
    setValue("purityStatement", template.purityStatement);
    setValue("introParagraph", template.introTemplate);
    setFormData({
      purityStatement: template.purityStatement,
      introParagraph: template.introTemplate,
      rows: template.rows.map((r) => ({ ...r, id: r.id })),
    });
  }, [gasTemplateId, gasTemplates, setValue, setFormData, formDataVersion]);

  const onCustomerSelect = (value: string) => {
    if (value === CUSTOMER_OTHER_ID) {
      setValue("customerName", "");
      setValue("customerAddress", "");
      setFormData({ customerName: "", customerAddress: "" });
      return;
    }
    const customer = customers.find((c) => c.id === value);
    if (customer) {
      setValue("customerName", customer.name);
      setValue("customerAddress", customer.address);
      setFormData({ customerName: customer.name, customerAddress: customer.address });
    }
  };

  // Sync store rows into form (rows are edited in store)
  const rows = formData.rows;

  const addRow = () => {
    const newRow = createGasRow("", "");
    setFormData({ rows: [...rows, newRow] });
  };

  const removeRow = (id: string) => {
    setFormData({ rows: rows.filter((r) => r.id !== id) });
  };

  const updateRow = (id: string, field: "name" | "quantity", value: string) => {
    setFormData({
      rows: rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    });
  };

  const onReset = () => {
    resetForm();
    reset({
      companyId: companies[0]?.id ?? "",
      date: new Date().toISOString().slice(0, 10),
      invoiceNumber: "",
      certificateNumber: generateCertificateNumber(),
      customerName: "",
      customerAddress: "",
      gasTemplateId: "",
      purityStatement: "",
      introParagraph: "",
      remarks: "",
      signatoryOverride: "",
    });
    setFormData({ rows: [] });
  };

  // When a draft/history is loaded, sync form with store
  useEffect(() => {
    if (formDataVersion === 0) return;
    const data = useCertificateStore.getState().formData;
    reset({
      companyId: data.companyId,
      date: data.date,
      invoiceNumber: data.invoiceNumber,
      certificateNumber: data.certificateNumber,
      customerName: data.customerName,
      customerAddress: data.customerAddress,
      gasTemplateId: data.gasTemplateId,
      purityStatement: data.purityStatement,
      introParagraph: data.introParagraph,
      remarks: data.remarks,
      signatoryOverride: data.signatoryOverride,
    });
  }, [formDataVersion, reset]);

  const singleCompany = companies.length <= 1;

  return (
    <Card className="w-full min-w-0 overflow-hidden">
      <CardHeader className="px-3 sm:px-6 py-4 sm:py-6">
        <CardTitle className="text-base sm:text-lg">Certificate details</CardTitle>
        {singleCompany && companies[0] && (
          <p className="text-xs sm:text-sm text-muted-foreground font-normal truncate">
            Generating as: <strong>{companies[0].name}</strong>
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-6 pb-4 sm:pb-6">
        <form className="space-y-3 sm:space-y-4" onSubmit={handleSubmit(() => {})}>
          {!singleCompany && (
            <div className="grid gap-2">
              <Label>Company</Label>
              <Select
                value={companyId}
                onValueChange={(v) => setValue("companyId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-2">
            <Label>Customer / Party</Label>
            <Select
              value={selectedCustomerId}
              onValueChange={onCustomerSelect}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customerOptions.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name || "(No name)"}
                  </SelectItem>
                ))}
                <SelectItem value={CUSTOMER_OTHER_ID}>
                  Other (enter manually)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Customer / Party name</Label>
            <Input placeholder="Name" {...register("customerName")} />
          </div>

          <div className="grid gap-2">
            <Label>Customer / Party address</Label>
            <Textarea
              placeholder="Full address"
              rows={2}
              {...register("customerAddress")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="grid gap-2">
              <Label>Invoice number</Label>
              <Input placeholder="e.g. 922" {...register("invoiceNumber")} className="w-full" />
            </div>
            <div className="grid gap-2">
              <Label>Date</Label>
              <Input type="date" {...register("date")} className="w-full" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Certificate number (optional)</Label>
            <Input
              placeholder="e.g. PC-2026-001"
              {...register("certificateNumber")}
            />
          </div>

          <div className="grid gap-2">
            <Label>Gas type</Label>
            <Select
              value={gasTemplateId}
              onValueChange={(v) => setValue("gasTemplateId", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gas" />
              </SelectTrigger>
              <SelectContent>
                {gasTemplates.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.gasName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label>Purity statement</Label>
            <Input
              placeholder="e.g. 99.999% pure"
              {...register("purityStatement")}
            />
          </div>

          <div className="grid gap-2">
            <Label>Intro paragraph (certificate body)</Label>
            <Textarea
              placeholder="Template with {{gasName}}, {{purityStatement}}, {{invoiceNumber}}..."
              rows={4}
              {...register("introParagraph")}
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label>Table rows (Element / Quantity)</Label>
              <Button type="button" variant="outline" size="sm" onClick={addRow}>
                <Plus className="h-4 w-4 mr-1" /> Add row
              </Button>
            </div>
            <div className="border rounded-md divide-y max-h-40 sm:max-h-48 overflow-y-auto">
              {rows.map((row, idx) => (
                <div
                  key={row.id}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 p-2 bg-muted/30"
                >
                  <span className="text-muted-foreground w-5 sm:w-6 shrink-0 text-sm">{idx + 1}.</span>
                  <Input
                    className="flex-1 min-w-0 sm:min-w-[8rem]"
                    placeholder="Element"
                    value={row.name}
                    onChange={(e) => updateRow(row.id, "name", e.target.value)}
                  />
                  <Input
                    className="w-full sm:w-28 md:w-32 min-w-0"
                    placeholder="Quantity"
                    value={row.quantity}
                    onChange={(e) => updateRow(row.id, "quantity", e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-8 w-8 sm:h-9 sm:w-9"
                    onClick={() => removeRow(row.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Remarks (optional)</Label>
            <Input placeholder="Remarks" {...register("remarks")} />
          </div>

          <div className="grid gap-2">
            <Label>Signatory override (optional)</Label>
            <Input
              placeholder="e.g. GUPTA GASES & REFRIGERATION"
              {...register("signatoryOverride")}
            />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
