import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { GasTemplate } from "@/types";

const COLL = "gas_templates";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db.collection<GasTemplate>(COLL).find({}).sort({ _id: 1 }).toArray();
    const gasTemplates = list.map(({ _id, ...doc }) => ({ ...doc, id: (doc as GasTemplate).id ?? String(_id) }));
    return NextResponse.json(gasTemplates);
  } catch (e) {
    console.error("GET /api/gas-templates", e);
    return NextResponse.json({ error: "Failed to fetch gas templates" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GasTemplate;
    const db = await getDb();
    const { insertedId } = await db.collection(COLL).insertOne({ ...body });
    const template = { ...body, id: body.id ?? String(insertedId) };
    return NextResponse.json(template);
  } catch (e) {
    console.error("POST /api/gas-templates", e);
    return NextResponse.json({ error: "Failed to create gas template" }, { status: 500 });
  }
}
