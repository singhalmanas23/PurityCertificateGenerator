import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import type { CertificateFormData } from "@/types";

const COLL = "drafts";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db
      .collection<CertificateFormData & { savedAt: string }>(COLL)
      .find({})
      .sort({ savedAt: -1 })
      .limit(50)
      .toArray();
    const drafts = list.map(({ _id, savedAt, ...data }) => data);
    return NextResponse.json(drafts);
  } catch (e) {
    console.error("GET /api/drafts", e);
    return NextResponse.json({ error: "Failed to fetch drafts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CertificateFormData;
    const db = await getDb();
    const doc = { ...body, savedAt: new Date().toISOString() };
    await db.collection(COLL).insertOne(doc);
    return NextResponse.json(body);
  } catch (e) {
    console.error("POST /api/drafts", e);
    return NextResponse.json({ error: "Failed to save draft" }, { status: 500 });
  }
}
