import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { defaultCompanies } from "@/data/companies";
import { defaultCustomers } from "@/data/customers";
import { defaultGasTemplates } from "@/data/gas-templates";

export async function POST() {
  try {
    const db = await getDb();

    const companiesColl = db.collection("companies");
    if ((await companiesColl.countDocuments()) === 0) {
      await companiesColl.insertMany(defaultCompanies.map((c) => ({ ...c })));
    }

    const customersColl = db.collection("customers");
    if ((await customersColl.countDocuments()) === 0) {
      await customersColl.insertMany(defaultCustomers.map((c) => ({ ...c })));
    }

    const gasColl = db.collection("gas_templates");
    if ((await gasColl.countDocuments()) === 0) {
      await gasColl.insertMany(defaultGasTemplates.map((g) => ({ ...g })));
    }

    return NextResponse.json({ ok: true, message: "Seed complete" });
  } catch (e) {
    console.error("POST /api/seed", e);
    return NextResponse.json({ error: "Seed failed" }, { status: 500 });
  }
}
