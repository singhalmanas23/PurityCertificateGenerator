"use client";

import { useState } from "react";
import { useCertificateStore } from "@/store/certificate-store";
import type { GasTemplate, GasRow } from "@/types";
import { createGasRow } from "@/data/gas-templates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, Copy, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { generateId } from "@/lib/utils";

export function GasesEditor() {
  const { gasTemplates, addGasTemplate, updateGasTemplate, deleteGasTemplate, duplicateGasTemplate } =
    useCertificateStore();
  const { toast } = useToast();
  const [expandedId, setExpandedId] = useState<string | null>(gasTemplates[0]?.id ?? null);

  const handleDuplicate = async (id: string) => {
    const dup = await duplicateGasTemplate(id);
    if (dup) {
      setExpandedId(dup.id);
      toast({ title: "Duplicated", description: `Created "${dup.gasName}".` });
    }
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this gas template?")) return;
    deleteGasTemplate(id);
    toast({ title: "Deleted", description: "Gas template removed." });
  };

  const handleAddNew = () => {
    const newTemplate: GasTemplate = {
      id: `gas-${generateId()}`,
      gasKey: `gas-${generateId()}`,
      gasName: "New Gas",
      purityStatement: "",
      introTemplate:
        "This is to certify that the purity of {{gasName}} supplied to you is {{purityStatement}} on invoice {{invoiceNumber}} and contains the following elements along with their mentioned quantity:-",
      rows: [],
    };
    addGasTemplate(newTemplate);
    setExpandedId(newTemplate.id);
    toast({ title: "Created", description: "Add gas name and rows." });
  };

  return (
    <div className="space-y-4 min-w-0">
      <Button onClick={handleAddNew} size="sm" className="text-xs sm:text-sm">
        <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
        Add gas template
      </Button>

      {gasTemplates.map((g) => (
        <Card key={g.id} className="min-w-0 overflow-hidden">
          <CardHeader
            className="flex flex-row items-center justify-between gap-2 cursor-pointer py-3 sm:py-4 px-3 sm:px-6"
            onClick={() => setExpandedId(expandedId === g.id ? null : g.id)}
          >
            <span className="font-medium text-sm sm:text-base truncate min-w-0">{g.gasName}</span>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDuplicate(g.id)}
                title="Duplicate"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(g.id)}
                title="Delete"
                className="text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              {expandedId === g.id ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </CardHeader>
          {expandedId === g.id && (
            <CardContent className="space-y-4 pt-0 border-t px-3 sm:px-6 pb-4 sm:pb-6">
              <div className="grid gap-2">
                <Label>Gas name</Label>
                <Input
                  defaultValue={g.gasName}
                  onBlur={(e) => updateGasTemplate(g.id, { gasName: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label>Purity statement</Label>
                <Input
                  defaultValue={g.purityStatement}
                  onBlur={(e) => updateGasTemplate(g.id, { purityStatement: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label>Intro template (use {"{{gasName}}"}, {"{{purityStatement}}"}, {"{{invoiceNumber}}"})</Label>
                <Textarea
                  rows={3}
                  defaultValue={g.introTemplate}
                  onBlur={(e) => updateGasTemplate(g.id, { introTemplate: e.target.value })}
                />
              </div>
              <GasRowsEditor
                rows={g.rows}
                onUpdate={(rows) => updateGasTemplate(g.id, { rows })}
              />
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}

function GasRowsEditor({
  rows,
  onUpdate,
}: {
  rows: GasRow[];
  onUpdate: (rows: GasRow[]) => void;
}) {
  const addRow = () => {
    onUpdate([...rows, createGasRow("", "")]);
  };

  const remove = (id: string) => {
    onUpdate(rows.filter((r) => r.id !== id));
  };

  const update = (id: string, field: "name" | "quantity", value: string) => {
    onUpdate(
      rows.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Table rows</Label>
        <Button variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4 mr-1" /> Add row
        </Button>
      </div>
      <div className="border rounded divide-y min-w-0">
        {rows.map((r, i) => (
          <div key={r.id} className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2 p-2">
            <span className="text-muted-foreground w-5 sm:w-6 shrink-0 text-sm">{i + 1}.</span>
            <Input
              className="flex-1 min-w-0"
              value={r.name}
              onChange={(e) => update(r.id, "name", e.target.value)}
            />
            <Input
              className="w-full sm:w-32 min-w-0"
              value={r.quantity}
              onChange={(e) => update(r.id, "quantity", e.target.value)}
            />
            <Button variant="ghost" size="icon" onClick={() => remove(r.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
