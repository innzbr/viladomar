import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = { title: "Vila do Mar · Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="pt-BR">
      <body className="bg-mist text-ink antialiased">{children}</body>
    </html>
  );
}
