"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

type CommandResponse = {
  success?: boolean;
  intent?: string;
  route?: string | null;
  answer?: unknown;
};

function formatAnswer(answer: unknown): string {
  if (answer == null) return "";
  if (typeof answer === "string") return answer.replace(/\\n/g, "\n");
  try {
    return JSON.stringify(answer, null, 2).replace(/\\n/g, "\n");
  } catch {
    return String(answer).replace(/\\n/g, "\n");
  }
}

export default function GlobalCommandBar() {
  const router = useRouter();
  const [command, setCommand] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CommandResponse | null>(null);

  async function runCommand(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = command.trim();
    if (!trimmed) return;

    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/command`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ command: trimmed }),
      });

      const data = await res.json();
      setResult(data);

      if (data?.route) {
        router.push(data.route);
      }
    } catch {
      setResult({
        success: false,
        intent: "error",
        answer: "Command bar could not reach the backend.",
      });
    } finally {
      setLoading(false);
    }
  }

  function closeResult() {
    setResult(null);
  }

  return (
    <div
      style={{
        position: "sticky",
        top: 68,
        zIndex: 30,
        background: "rgba(255,255,255,0.96)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid #e5e7eb",
        padding: "12px 20px",
      }}
    >
      <form
        onSubmit={runCommand}
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <input
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Ask Jarvis: finance summary, boutique briefing, daily briefing..."
          style={{
            flex: 1,
            minWidth: 320,
            padding: "12px 14px",
            borderRadius: 12,
            border: "1px solid #d1d5db",
            fontSize: 15,
            outline: "none",
            background: "#ffffff",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            padding: "12px 16px",
            borderRadius: 12,
            border: "none",
            background: "#111827",
            color: "#ffffff",
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
          }}
        >
          {loading ? "Running..." : "Run"}
        </button>

        {result ? (
          <button
            type="button"
            onClick={closeResult}
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              border: "1px solid #d1d5db",
              background: "#ffffff",
              color: "#111827",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Clear
          </button>
        ) : null}
      </form>

      {result?.answer ? (
        <div
          style={{
            marginTop: 12,
            borderRadius: 14,
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            color: "#111827",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 14px",
              borderBottom: "1px solid #e5e7eb",
              background: "#ffffff",
            }}
          >
            <strong>
              Jarvis {result.intent ? `• ${result.intent}` : ""}
            </strong>

            <button
              type="button"
              onClick={closeResult}
              style={{
                border: "none",
                background: "transparent",
                fontSize: 20,
                lineHeight: 1,
                cursor: "pointer",
                color: "#6b7280",
              }}
              aria-label="Close result"
              title="Close"
            >
              ×
            </button>
          </div>

          <div
            style={{
              padding: 14,
              whiteSpace: "pre-wrap",
              lineHeight: 1.5,
              fontSize: 14,
              maxHeight: 320,
              overflowY: "auto",
            }}
          >
            {formatAnswer(result.answer)}
          </div>
        </div>
      ) : null}
    </div>
  );
}
