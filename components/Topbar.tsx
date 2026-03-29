"use client";

export default function Topbar() {
  return (
    <div
      style={{
        height: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#111827" }}>
          Jarvis Chief of Staff
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
          Executive command center
        </div>
      </div>

      <div
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: "#065f46",
          background: "#ecfdf5",
          border: "1px solid #a7f3d0",
          borderRadius: 999,
          padding: "6px 10px",
        }}
      >
        System Online
      </div>
    </div>
  );
}
