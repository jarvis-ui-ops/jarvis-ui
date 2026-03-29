"use client";

import { useState } from "react";

export default function HomePage() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("Jarvis online. Ready for commands.");
  const [loading, setLoading] = useState(false);

  async function handleCommand(value?: string) {
    const raw = (value ?? input).trim();
    if (!raw) return;

    setLoading(true);

    try {
      if (raw === "/status") {
        const res = await fetch("http://127.0.0.1:8000/status");
        const data = await res.json();
        setResponse(JSON.stringify(data, null, 2));
      } else if (raw === "/build") {
        const res = await fetch("http://127.0.0.1:8000/build-summary");
        const data = await res.json();
        setResponse(data.answer || JSON.stringify(data, null, 2));
      } else if (raw === "/memory") {
        const res = await fetch("http://127.0.0.1:8000/memory/recent");
        const data = await res.json();
        setResponse(JSON.stringify(data, null, 2));
      } else {
        const res = await fetch("http://127.0.0.1:8000/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: raw }),
        });
        const data = await res.json();
        setResponse(data.answer || JSON.stringify(data, null, 2));
      }
    } catch (err: any) {
      setResponse("Error: " + err.message);
    } finally {
      setLoading(false);
      setInput("");
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0b1120",
        color: "white",
        padding: "32px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div
          style={{
            marginBottom: 24,
            padding: 24,
            borderRadius: 18,
            background: "linear-gradient(135deg, #111827, #0f172a)",
            border: "1px solid #1f2937",
          }}
        >
          <h1 style={{ margin: 0, fontSize: 38 }}>Jarvis</h1>
          <p style={{ marginTop: 8, color: "#9ca3af", fontSize: 16 }}>
            Local Chief of Staff Command Center
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 14,
            marginBottom: 24,
          }}
        >
          <button onClick={() => handleCommand("/status")} style={cardButton}>
            <div style={cardTitle}>System Status</div>
            <div style={cardText}>Check backend health</div>
          </button>

          <button onClick={() => handleCommand("/build")} style={cardButton}>
            <div style={cardTitle}>Build Summary</div>
            <div style={cardText}>See what Jarvis has built so far</div>
          </button>

          <button onClick={() => handleCommand("/memory")} style={cardButton}>
            <div style={cardTitle}>Recent Memory</div>
            <div style={cardText}>Review latest saved notes</div>
          </button>

          <button onClick={() => setInput("What have we built so far?")} style={cardButton}>
            <div style={cardTitle}>Ask Jarvis</div>
            <div style={cardText}>Queue a normal question</div>
          </button>
        </div>

        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 18,
            padding: 18,
            marginBottom: 24,
          }}
        >
          <div style={{ marginBottom: 12, color: "#9ca3af", fontSize: 14 }}>
            Command Bar
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCommand();
              }}
              placeholder="Type /status, /build, /memory, or ask a normal question..."
              style={{
                flex: 1,
                minWidth: 260,
                padding: 14,
                borderRadius: 12,
                border: "1px solid #374151",
                background: "#0f172a",
                color: "white",
                fontSize: 16,
                outline: "none",
              }}
            />

            <button onClick={() => handleCommand()} disabled={loading} style={sendButton}>
              {loading ? "Working..." : "Send"}
            </button>
          </div>
        </div>

        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: 18,
            padding: 18,
          }}
        >
          <div style={{ marginBottom: 12, color: "#9ca3af", fontSize: 14 }}>
            Response
          </div>

          <pre
            style={{
              margin: 0,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              lineHeight: 1.6,
              fontSize: 15,
              color: "#f3f4f6",
              minHeight: 220,
            }}
          >
            {response}
          </pre>
        </div>
      </div>
    </main>
  );
}

const cardButton: React.CSSProperties = {
  background: "#111827",
  border: "1px solid #1f2937",
  borderRadius: 18,
  padding: 18,
  textAlign: "left",
  cursor: "pointer",
  color: "white",
};

const cardTitle: React.CSSProperties = {
  fontSize: 17,
  fontWeight: 700,
  marginBottom: 6,
};

const cardText: React.CSSProperties = {
  fontSize: 14,
  color: "#9ca3af",
};

const sendButton: React.CSSProperties = {
  padding: "14px 18px",
  borderRadius: 12,
  border: "1px solid #374151",
  background: "#2563eb",
  color: "white",
  cursor: "pointer",
  minWidth: 120,
  fontSize: 15,
};
