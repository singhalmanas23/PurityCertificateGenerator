"use client";

import { create } from "zustand";
import type { CertificateFormData, Company, GasTemplate, CertificateHistoryItem, Customer } from "@/types";
import { defaultCompanies } from "@/data/companies";
import { defaultGasTemplates } from "@/data/gas-templates";
import { defaultCustomers } from "@/data/customers";
import { generateCertificateNumber, generateId } from "@/lib/utils";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

const emptyFormData: CertificateFormData = {
  companyId: "",
  invoiceNumber: "",
  certificateNumber: "",
  date: todayIso(),
  customerName: "",
  customerAddress: "",
  gasTemplateId: "",
  purityStatement: "",
  introParagraph: "",
  rows: [],
  remarks: "",
  signatoryOverride: "",
};

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function apiDelete(path: string): Promise<void> {
  const res = await fetch(path, { method: "DELETE" });
  if (!res.ok) throw new Error(await res.text());
}

type CertificateState = {
  companies: Company[];
  gasTemplates: GasTemplate[];
  customers: Customer[];
  formData: CertificateFormData;
  drafts: CertificateFormData[];
  history: CertificateHistoryItem[];
  formDataVersion: number;
  isLoading: boolean;
  loadError: string | null;

  setFormData: (data: Partial<CertificateFormData>) => void;
  resetForm: () => void;

  saveDraft: () => Promise<void>;
  loadDraft: (data: CertificateFormData) => void;
  addToHistory: (data: CertificateFormData) => Promise<void>;
  loadFromHistory: (item: CertificateHistoryItem) => void;
  clearHistory: () => Promise<void>;

  setCompanies: (companies: Company[]) => void;
  setGasTemplates: (templates: GasTemplate[]) => void;
  setCustomers: (customers: Customer[]) => void;
  addCompany: (company: Company) => Promise<void>;
  updateCompany: (id: string, data: Partial<Company>) => Promise<void>;
  addCustomer: (customer: Customer) => Promise<void>;
  updateCustomer: (id: string, data: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addGasTemplate: (template: GasTemplate) => Promise<void>;
  updateGasTemplate: (id: string, data: Partial<GasTemplate>) => Promise<void>;
  deleteGasTemplate: (id: string) => Promise<void>;
  duplicateGasTemplate: (id: string) => Promise<GasTemplate | null>;

  hydrate: () => Promise<void>;
};

export const useCertificateStore = create<CertificateState>()((set, get) => ({
  companies: defaultCompanies,
  gasTemplates: defaultGasTemplates,
  customers: defaultCustomers,
  formData: { ...emptyFormData },
  drafts: [],
  history: [],
  formDataVersion: 0,
  isLoading: false,
  loadError: null,

  setFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),

  resetForm: () =>
    set((s) => ({
      formData: {
        ...emptyFormData,
        companyId: s.companies[0]?.id ?? "",
        date: todayIso(),
        certificateNumber: generateCertificateNumber(),
      },
      formDataVersion: s.formDataVersion + 1,
    })),

  saveDraft: async () => {
    const { formData } = get();
    if (!formData.customerName && !formData.invoiceNumber) return;
    try {
      await apiPost("/api/drafts", formData);
      const drafts = await apiGet<CertificateFormData[]>("/api/drafts");
      set({ drafts });
    } catch {
      // offline or API error: keep local state only
      set((s) => ({
        drafts: [{ ...formData }, ...s.drafts].slice(0, 50),
      }));
    }
  },

  loadDraft: (data) =>
    set((s) => ({ formData: { ...data }, formDataVersion: s.formDataVersion + 1 })),

  addToHistory: async (data) => {
    const template = get().gasTemplates.find((t) => t.id === data.gasTemplateId);
    const item: CertificateHistoryItem = {
      id: generateId(),
      savedAt: new Date().toISOString(),
      customerName: data.customerName,
      invoiceNumber: data.invoiceNumber,
      gasName: template?.gasName ?? "Unknown",
      data: { ...data },
    };
    try {
      await apiPost("/api/history", item);
      const history = await apiGet<CertificateHistoryItem[]>("/api/history");
      set({ history });
    } catch {
      set((s) => ({ history: [item, ...s.history].slice(0, 100) }));
    }
  },

  loadFromHistory: (item) =>
    set((s) => ({ formData: { ...item.data }, formDataVersion: s.formDataVersion + 1 })),

  clearHistory: async () => {
    try {
      await apiDelete("/api/history");
      set({ history: [] });
    } catch {
      set({ history: [] });
    }
  },

  setCompanies: (companies) => set({ companies }),
  setGasTemplates: (templates) => set({ gasTemplates: templates }),
  setCustomers: (customers) => set({ customers }),

  addCompany: async (company) => {
    try {
      const created = await apiPost<Company>("/api/companies", company);
      set((s) => ({ companies: [...s.companies, created] }));
    } catch {
      set((s) => ({ companies: [...s.companies, company] }));
    }
  },

  updateCompany: async (id, data) => {
    try {
      await apiPut(`/api/companies/${encodeURIComponent(id)}`, data);
      set((s) => ({
        companies: s.companies.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }));
    } catch {
      set((s) => ({
        companies: s.companies.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }));
    }
  },

  addCustomer: async (customer) => {
    try {
      const created = await apiPost<Customer>("/api/customers", customer);
      set((s) => ({ customers: [...s.customers, created] }));
    } catch {
      set((s) => ({ customers: [...s.customers, customer] }));
    }
  },

  updateCustomer: async (id, data) => {
    try {
      await apiPut(`/api/customers/${encodeURIComponent(id)}`, data);
      set((s) => ({
        customers: s.customers.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }));
    } catch {
      set((s) => ({
        customers: s.customers.map((c) => (c.id === id ? { ...c, ...data } : c)),
      }));
    }
  },

  deleteCustomer: async (id) => {
    try {
      await apiDelete(`/api/customers/${encodeURIComponent(id)}`);
      set((s) => ({ customers: s.customers.filter((c) => c.id !== id) }));
    } catch {
      set((s) => ({ customers: s.customers.filter((c) => c.id !== id) }));
    }
  },

  addGasTemplate: async (template) => {
    try {
      const created = await apiPost<GasTemplate>("/api/gas-templates", template);
      set((s) => ({ gasTemplates: [...s.gasTemplates, created] }));
      return created;
    } catch {
      set((s) => ({ gasTemplates: [...s.gasTemplates, template] }));
      return template;
    }
  },

  updateGasTemplate: async (id, data) => {
    try {
      await apiPut(`/api/gas-templates/${encodeURIComponent(id)}`, data);
      set((s) => ({
        gasTemplates: s.gasTemplates.map((t) => (t.id === id ? { ...t, ...data } : t)),
      }));
    } catch {
      set((s) => ({
        gasTemplates: s.gasTemplates.map((t) => (t.id === id ? { ...t, ...data } : t)),
      }));
    }
  },

  deleteGasTemplate: async (id) => {
    try {
      await apiDelete(`/api/gas-templates/${encodeURIComponent(id)}`);
      set((s) => ({ gasTemplates: s.gasTemplates.filter((t) => t.id !== id) }));
    } catch {
      set((s) => ({ gasTemplates: s.gasTemplates.filter((t) => t.id !== id) }));
    }
  },

  duplicateGasTemplate: async (id) => {
    const template = get().gasTemplates.find((t) => t.id === id);
    if (!template) return null;
    const newId = `${template.gasKey}-copy-${Date.now()}`;
    const duplicate: GasTemplate = {
      ...JSON.parse(JSON.stringify(template)),
      id: newId,
      gasKey: newId,
      rows: template.rows.map((r) => ({ ...r, id: `row-${generateId()}` })),
    };
    await get().addGasTemplate(duplicate);
    return duplicate;
  },

  hydrate: async () => {
    set({ isLoading: true, loadError: null });
    try {
      let [companies, gasTemplates, customers, drafts, history] = await Promise.all([
        apiGet<Company[]>("/api/companies").catch(() => defaultCompanies),
        apiGet<GasTemplate[]>("/api/gas-templates").catch(() => defaultGasTemplates),
        apiGet<Customer[]>("/api/customers").catch(() => defaultCustomers),
        apiGet<CertificateFormData[]>("/api/drafts").catch(() => []),
        apiGet<CertificateHistoryItem[]>("/api/history").catch(() => []),
      ]);
      if (!companies?.length && !gasTemplates?.length && !customers?.length) {
        await fetch("/api/seed", { method: "POST" }).catch(() => {});
        [companies, gasTemplates, customers] = await Promise.all([
          apiGet<Company[]>("/api/companies").catch(() => defaultCompanies),
          apiGet<GasTemplate[]>("/api/gas-templates").catch(() => defaultGasTemplates),
          apiGet<Customer[]>("/api/customers").catch(() => defaultCustomers),
        ]);
      }
      set({
        companies: companies?.length ? companies : defaultCompanies,
        gasTemplates: gasTemplates?.length ? gasTemplates : defaultGasTemplates,
        customers: customers?.length ? customers : defaultCustomers,
        drafts: drafts ?? [],
        history: history ?? [],
        isLoading: false,
        loadError: null,
      });
    } catch (e) {
      set({
        isLoading: false,
        loadError: e instanceof Error ? e.message : "Failed to load data",
      });
    }
  },
}));
