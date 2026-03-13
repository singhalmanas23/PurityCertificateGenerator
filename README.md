# Purity Certificate Generator

Internal-use web app for **Gupta Gases & Refrigeration** to generate gas purity certificates in a document-style layout. Certificate content is driven by gas templates; users select a company, enter invoice and customer details, choose a gas type, and the certificate body and table auto-populate (with optional edits before print/PDF).

## Tech stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui** (Radix-based components)
- **React Hook Form** + **Zod**
- **Zustand** (local state; data loaded from API)
- **jsPDF** + **html2canvas** (PDF export)
- **MongoDB** for companies, customers, gas templates, drafts, and certificate history

## Getting started

1. Copy `.env.local.example` to `.env.local` and set your MongoDB connection string:
   ```bash
   cp .env.local.example .env.local
   # Edit .env.local: MONGODB_URI=mongodb+srv://...
   ```
2. Install and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000). On first load, if the database is empty, the app will seed default companies, customers, and gas templates.

## Features

- **Certificate generator**
  - Left: form (company, date, invoice, customer, gas type, editable intro/rows).
  - Right: live A4 certificate preview.
  - Actions: Download PDF, Print, Save draft, Duplicate, Reset, Export/Import JSON.

- **Gas-template system**
  - Each gas has: name, purity statement, intro template (with `{{gasName}}`, `{{purityStatement}}`, `{{invoiceNumber}}`), and table rows.
  - Selecting a gas fills the form; user can edit before generating.

- **Company configuration**
  - Default: Gupta Gases & Refrigeration (address, email, phones, signature label, primary color).
  - Editable in Master Data.

- **Master Data** (`/admin`)
  - Companies: edit name, address, email, phones, logo URL, signature label, primary color.
  - Gas templates: add/edit/duplicate/delete; edit name, purity, intro template, table rows.

- **Persistence (MongoDB)**
  - Companies, customers, gas templates, drafts, and certificate history are stored in MongoDB. Without `MONGODB_URI` in `.env.local`, the app shows a warning and uses in-memory defaults.

## Project structure

- `app/` – routes (home, admin).
- `components/certificate/` – certificate document, preview, drafts/history.
- `components/forms/` – certificate form.
- `components/master-data/` – companies and gas templates editors.
- `components/ui/` – shared UI (Button, Input, Select, Card, Toast, etc.).
- `data/` – seed companies and gas templates.
- `lib/` – template interpolation, PDF export, utils.
- `store/` – Zustand store (form state, master data, drafts, history).
- `types/` – shared TypeScript types.

## Print / PDF

- **Print**: Use the Print button; only the certificate area is printed (A4 portrait).
- **PDF**: Download PDF renders the current preview via html2canvas + jsPDF.

## Seed gas templates

Included examples: UHP Zero Air, UHP Hydrogen, UHP Nitrogen, UHP Oxygen, UHP Argon. Add more in `/admin` or extend `data/gas-templates.ts`.

## Deploy on Vercel

1. Push this project to GitHub (create a repo and push, or use an existing repo with this folder as the root).
2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project** → Import your repository.
3. Set **Root Directory** to this folder if the repo root is different (e.g. `Purity Certificate Generator`).
4. Add environment variable:
   - **Name:** `MONGODB_URI`
   - **Value:** your MongoDB connection string (same as in `.env.local`).
5. Click **Deploy**. After the first deploy, the app will seed default data when the DB is empty.

**Or use the CLI:**

```bash
cd "Purity Certificate Generator"
npx vercel
# Follow prompts; when asked for env vars, add MONGODB_URI
# Or add later: Project Settings → Environment Variables
```
