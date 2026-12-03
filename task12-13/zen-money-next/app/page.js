"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getTransactions, getCategories, deleteTransaction } from "@/lib/api";

const EMPTY_FILTERS = { type: "", category_id: "", from: "", to: "" };

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    getTransactions(params)
      .then((data) => { if (!cancelled) { setItems(data); setError(""); } })
      .catch((e) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [filters, reloadKey]);

  const setFilter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  async function handleDelete(id) {
    if (!confirm("Удалить операцию?")) return;
    try {
      await deleteTransaction(id);
      setReloadKey((k) => k + 1);
    } catch (e) {
      setError(e.message);
    }
  }

  const income = items.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = items.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <>
      <h1>Операции</h1>
      {error && <p className="error">{error}</p>}

      <div className="summary">
        <div>Доход: <b className="income">{income}</b></div>
        <div>Расход: <b className="expense">{expense}</b></div>
        <div>Баланс: <b>{income - expense}</b></div>
      </div>

      <div className="filters">
        <select value={filters.type} onChange={setFilter("type")}>
          <option value="">Все типы</option>
          <option value="income">Доход</option>
          <option value="expense">Расход</option>
        </select>
        <select value={filters.category_id} onChange={setFilter("category_id")}>
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input type="date" value={filters.from} onChange={setFilter("from")} />
        <input type="date" value={filters.to} onChange={setFilter("to")} />
        <button onClick={() => setFilters(EMPTY_FILTERS)}>Сбросить</button>
      </div>

      {items.length === 0 ? (
        <p>Операций нет.</p>
      ) : (
        <ul className="list">
          {items.map((t) => (
            <li key={t.id}>
              <Link href={`/transaction/${t.id}`}>
                <span>{t.date}</span>
                <span>{t.category_name ?? "без категории"}</span>
                <span className={t.type}>
                  {t.type === "income" ? "+" : "−"}{t.amount}
                </span>
              </Link>
              <button onClick={() => handleDelete(t.id)}>Удалить</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}