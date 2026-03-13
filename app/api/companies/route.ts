import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { Company } from "@/types";

const COLL = "companies";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db.collection<Company>(COLL).find({}).sort({ _id: 1 }).toArray();
    const companies = list.map(({ _id, ...doc }) => ({ ...doc, id: (doc as Company).id ?? String(_id) }));
    return NextResponse.json(companies);
  } catch (e) {
    console.error("GET /api/companies", e);
    return NextResponse.json({ error: "Failed to fetch companies" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Company;
    const db = await getDb();
    const { insertedId } = await db.collection(COLL).insertOne({ ...body });
    const company = { ...body, id: body.id ?? String(insertedId) };
    return NextResponse.json(company);
  } catch (e) {
    console.error("POST /api/companies", e);
    return NextResponse.json({ error: "Failed to create company" }, { status: 500 });
  }
}
