import { NextResponse } from "next/server";
import db from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = db.prepare("SELECT * FROM categories ORDER BY name").all();
  return NextResponse.json(rows);
}

export async function POST(request) {
  const { name } = await request.json();
  if (!name?.trim()) {
    return NextResponse.json({ error: "name обязателен" }, { status: 400 });
  }
  try {
    const r = db.prepare("INSERT INTO categories (name) VALUES (?)").run(name.trim());
    return NextResponse.json({ id: r.lastInsertRowid, name: name.trim() }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Такая категория уже есть" }, { status: 409 });
  }
}