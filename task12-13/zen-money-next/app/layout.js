import Link from "next/link";
import "./globals.css";

export const metadata = {
  title: "Zen-Money",
  description: "Учёт доходов и расходов",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <nav className="nav">
          <span className="logo">Zen-Money</span>
          <Link href="/">Операции</Link>
          <Link href="/add">Добавить</Link>
        </nav>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}