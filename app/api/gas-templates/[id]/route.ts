import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { GasTemplate } from "@/types";

const COLL = "gas_templates";

export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id;
  try {
    const body = (await _request.json()) as Partial<GasTemplate>;
    const db = await getDb();
    await db.collection(COLL).updateOne(
      { id },
      { $set: body },
      { upsert: false }
    );
    const doc = await db.collection<GasTemplate>(COLL).findOne({ id });
    if (!doc) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { _id, ...rest } = doc;
    return NextResponse.json({ ...rest, id: rest.id ?? id });
  } catch (e) {
    console.error("PUT /api/gas-templates/[id]", e);
    return NextResponse.json({ error: "Failed to update gas template" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id;
  try {
    const db = await getDb();
    const result = await db.collection(COLL).deleteOne({ id });
    if (result.deletedCount === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/gas-templates/[id]", e);
    return NextResponse.json({ error: "Failed to delete gas template" }, { status: 500 });
  }
}
