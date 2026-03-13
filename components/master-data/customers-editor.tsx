"use client";

import { useRef } from "react";
import { useCertificateStore } from "@/store/certificate-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save } from "lucide-react";
import { generateId } from "@/lib/utils";
import type { Customer } from "@/types";

function CustomerCard({
  customer,
  onUpdate,
  onDelete,
  onSaved,
}: {
  customer: Customer;
  onUpdate: (id: string, data: Partial<Customer>) => void;
  onDelete: (id: string) => void;
  onSaved: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);

  const handleSave = () => {
    const name = nameRef.current?.value ?? "";
    const address = addressRef.current?.value ?? "";
    onUpdate(customer.id, { name, address });
    onSaved();
  };

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardContent className="pt-3 sm:pt-4 space-y-3 sm:space-y-4 px-3 sm:px-6 pb-4 sm:pb-6">
        <div className="flex justify-between items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="text-xs sm:text-sm"
            onClick={handleSave}
          >
            <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
            Save
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(customer.id)}
            className="text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-2">
          <Label>Name</Label>
          <Input
            ref={nameRef}
            defaultValue={customer.name}
            placeholder="e.g. Selquet Testing and Research Laboratory"
          />
        </div>
        <div className="grid gap-2">
          <Label>Address (optional)</Label>
          <Textarea
            ref={addressRef}
            defaultValue={customer.address}
            placeholder="Full address"
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function CustomersEditor() {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useCertificateStore();
  const { toast } = useToast();

  const handleAdd = () => {
    addCustomer({
      id: `customer-${generateId()}`,
      name: "",
      address: "",
    });
    toast({ title: "Added", description: "New customer added. Edit name and address, then click Save." });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Remove this customer from the list?")) return;
    deleteCustomer(id);
    toast({ title: "Removed", description: "Customer removed from list." });
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        These appear in the &quot;Customer / Party&quot; dropdown on the main form. Add your
        frequent parties (e.g. Selquet Testing and Research Laboratory, Shreya Lifesciences) for
        one-click selection.
      </p>
      <Button onClick={handleAdd} size="sm">
        <Plus className="h-4 w-4 mr-2" />
        Add customer
      </Button>

      <div className="space-y-4">
        {customers.map((c) => (
          <CustomerCard
            key={c.id}
            customer={c}
            onUpdate={updateCustomer}
            onDelete={handleDelete}
            onSaved={() => toast({ title: "Saved", description: "Customer updated." })}
          />
        ))}
      </div>
    </div>
  );
}
