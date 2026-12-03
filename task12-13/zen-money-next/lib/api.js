async function request(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Ошибка запроса");
  return data;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export function getTransactions(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/transactions${qs ? "?" + qs : ""}`);
}

export const getTransaction = (id) => request(`/api/transactions/${id}`);
export const createTransaction = (data) => request("/api/transactions", json("POST", data));
export const updateTransaction = (id, data) => request(`/api/transactions/${id}`, json("PUT", data));
export const deleteTransaction = (id) => request(`/api/transactions/${id}`, { method: "DELETE" });

export const getCategories = () => request("/api/categories");
export const createCategory = (name) => request("/api/categories", json("POST", { name }));