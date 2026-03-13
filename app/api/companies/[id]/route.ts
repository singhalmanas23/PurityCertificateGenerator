import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { Company } from "@/types";

const COLL = "companies";

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id;
  try {
    const body = (await _request.json()) as Partial<Company>;
    const db = await getDb();
    await db.collection(COLL).updateOne(
      { id },
      { $set: body },
      { upsert: false }
    );
    const doc = await db.collection<Company>(COLL).findOne({ id });
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { _id, ...rest } = doc;
    return NextResponse.json({ ...rest, id: rest.id ?? id });
  } catch (e) {
    console.error("PUT /api/companies/[id]", e);
    return NextResponse.json({ error: "Failed to update company" }, { status: 500 });
  }
}
