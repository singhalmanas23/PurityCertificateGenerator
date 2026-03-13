import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { Customer } from "@/types";

const COLL = "customers";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db.collection<Customer>(COLL).find({}).sort({ _id: 1 }).toArray();
    const customers = list.map(({ _id, ...doc }) => ({ ...doc, id: (doc as Customer).id ?? String(_id) }));
    return NextResponse.json(customers);
  } catch (e) {
    console.error("GET /api/customers", e);
    return NextResponse.json({ error: "Failed to fetch customers" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Customer;
    const db = await getDb();
    const { insertedId } = await db.collection(COLL).insertOne({ ...body });
    const customer = { ...body, id: body.id ?? String(insertedId) };
    return NextResponse.json(customer);
  } catch (e) {
    console.error("POST /api/customers", e);
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 });
  }
}
