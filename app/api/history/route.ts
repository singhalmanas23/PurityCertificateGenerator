import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { CertificateHistoryItem } from "@/types";

const COLL = "history";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db
      .collection<CertificateHistoryItem>(COLL)
      .find({})
      .sort({ savedAt: -1 })
      .limit(100)
      .toArray();
    const history = list.map(({ _id, ...doc }) => ({ ...doc, id: doc.id ?? String(_id) }));
    return NextResponse.json(history);
  } catch (e) {
    console.error("GET /api/history", e);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CertificateHistoryItem;
    const db = await getDb();
    const doc = { ...body, savedAt: body.savedAt ?? new Date().toISOString() };
    await db.collection(COLL).insertOne(doc);
    return NextResponse.json(body);
  } catch (e) {
    console.error("POST /api/history", e);
    return NextResponse.json({ error: "Failed to add history" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const db = await getDb();
    await db.collection(COLL).deleteMany({});
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/history", e);
    return NextResponse.json({ error: "Failed to clear history" }, { status: 500 });
  }
}
