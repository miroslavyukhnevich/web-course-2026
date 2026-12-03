import { NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  const row = db
    .prepare(
      `SELECT t.*, c.name AS category_name
       FROM transactions t
       LEFT JOIN categories c ON c.id = t.category_id
       WHERE t.id = ?`
    )
    .get(id);
  if (!row) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json(row);
}

export async function PUT(request, { params }) {
  const { id } = await params;
  const { amount, type, category_id, description, date } = await request.json();
  const r = db
    .prepare(
      "UPDATE transactions SET amount=?, type=?, category_id=?, description=?, date=? WHERE id=?"
    )
    .run(amount, type, category_id ?? null, description ?? "", date, id);
  if (r.changes === 0) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const r = db.prepare("DELETE FROM transactions WHERE id = ?").run(id);
  if (r.changes === 0) return NextResponse.json({ error: "Не найдено" }, { status: 404 });
  return NextResponse.json({ ok: true });
}