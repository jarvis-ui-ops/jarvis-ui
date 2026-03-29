"use client";

import Link from "next/link";

type Props = {
  title: string;
  description: string;
  href?: string;
};

export default function DashboardCard({ title, description, href }: Props) {
  const content = (
    <div
      style={{
        background: "white",
        border: "1px solid #e5e7eb",
        borderRadius: 18,
        padding: 20,
        boxShadow: "0 6px 20px rgba(0,0,0,0.05)",
        minHeight: 140,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{title}</div>
      <div style={{ color: "#6b7280", lineHeight: 1.5 }}>{description}</div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} style={{ textDecoration: "none", color: "inherit" }}>
        {content}
      </Link>
    );
  }

  return content;
}
