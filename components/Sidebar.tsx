"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Executive", href: "/executive" },
  { label: "Finance", href: "/finance" },
  { label: "Investments", href: "/investments" },
  { label: "Boutique", href: "/boutique" },
  { label: "Accounts", href: "/accounts" },
  { label: "Calendar", href: "/calendar" },
  { label: "Tasks", href: "/tasks" },
  { label: "Reports", href: "/reports" },
  { label: "Memory", href: "/memory" },
  { label: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      style={{
        width: 240,
        background: "#111827",
        color: "white",
        minHeight: "100vh",
        padding: 20,
        boxSizing: "border-box",
        borderRight: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div style={{ marginBottom: 30 }}>
        <div style={{ fontSize: 28, fontWeight: 800 }}>Jarvis</div>
        <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 4 }}>
          Chief of Staff OS
        </div>
      </div>

      <nav style={{ display: "grid", gap: 8 }}>
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                textDecoration: "none",
                color: "white",
                padding: "12px 14px",
                borderRadius: 12,
                background: active ? "#1f2937" : "transparent",
                border: active ? "1px solid rgba(255,255,255,0.08)" : "1px solid transparent",
                fontWeight: active ? 700 : 500,
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
