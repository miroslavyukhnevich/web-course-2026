"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getTransaction, deleteTransaction } from "@/lib/api";

export default function TransactionPage() {
  const { id } = useParams();
  const router = useRouter();
  const [t, setT] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getTransaction(id).then(setT).catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!confirm("Удалить операцию?")) return;
    try {
      await deleteTransaction(id);
      router.push("/");
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) {
    return (
      <>
        <p className="error">{error}</p>
        <Link href="/">← Назад к списку</Link>
      </>
    );
  }
  if (!t) return <p>Загрузка…</p>;

  return (
    <>
      <h1>Операция №{t.id}</h1>
      <p>Сумма: <b className={t.type}>{t.type === "income" ? "+" : "−"}{t.amount}</b></p>
      <p>Тип: {t.type === "income" ? "доход" : "расход"}</p>
      <p>Категория: {t.category_name ?? "без категории"}</p>
      <p>Описание: {t.description || "—"}</p>
      <p>Дата: {t.date}</p>
      <div className="form-row">
        <button onClick={handleDelete}>Удалить</button>
      </div>
      <Link href="/">← Назад к списку</Link>
    </>
  );
}