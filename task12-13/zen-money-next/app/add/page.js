"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCategories, createCategory, createTransaction } from "@/lib/api";

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    amount: "",
    type: "expense",
    category_id: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    getCategories().then(setCategories).catch((e) => setError(e.message));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleAddCategory() {
    if (!newCategory.trim()) return;
    try {
      const created = await createCategory(newCategory);
      setCategories([...categories, created]);
      setForm({ ...form, category_id: String(created.id) });
      setNewCategory("");
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await createTransaction({
        ...form,
        amount: Number(form.amount),
        category_id: form.category_id ? Number(form.category_id) : null,
      });
      router.push("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Новая операция</h1>
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit} className="form">
        <input type="number" step="0.01" min="0" placeholder="Сумма"
          value={form.amount} onChange={set("amount")} required />

        <select value={form.type} onChange={set("type")}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>

        <select value={form.category_id} onChange={set("category_id")}>
          <option value="">Без категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <input placeholder="Описание" value={form.description} onChange={set("description")} />
        <input type="date" value={form.date} onChange={set("date")} required />
        <button type="submit">Сохранить</button>
      </form>

      <h2>Новая категория</h2>
      <div className="form-row">
        <input placeholder="Название" value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)} />
        <button type="button" onClick={handleAddCategory}>Создать</button>
      </div>
    </>
  );
}