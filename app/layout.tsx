import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import GlobalCommandBar from "@/components/GlobalCommandBar";

export const metadata: Metadata = {
  title: "Jarvis Chief of Staff",
  description: "AI Chief of Staff dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif", background: "#f3f4f6" }}>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Sidebar />
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <Topbar />
            <GlobalCommandBar />
            <main style={{ padding: 24 }}>{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
