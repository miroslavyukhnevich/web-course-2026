import { NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const where = [];
  const args = [];

  const type = searchParams.get("type");
  const category = searchParams.get("category_id");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (type)     { where.push("t.type = ?");        args.push(type); }
  if (category) { where.push("t.category_id = ?"); args.push(category); }
  if (from)     { where.push("t.date >= ?");       args.push(from); }
  if (to)       { where.push("t.date <= ?");       args.push(to); }

  const sql = `
    SELECT t.*, c.name AS category_name
    FROM transactions t
    LEFT JOIN categories c ON c.id = t.category_id
    ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY t.date DESC, t.id DESC`;

  return NextResponse.json(db.prepare(sql).all(...args));
}

export async function POST(request) {
  const { amount, type, category_id, description, date } = await request.json();
  if (!amount || !type || !date) {
    return NextResponse.json({ error: "amount, type, date обязательны" }, { status: 400 });
  }
  const r = db
    .prepare(
      "INSERT INTO transactions (amount, type, category_id, description, date) VALUES (?,?,?,?,?)"
    )
    .run(amount, type, category_id ?? null, description ?? "", date);
  return NextResponse.json({ id: r.lastInsertRowid }, { status: 201 });
}