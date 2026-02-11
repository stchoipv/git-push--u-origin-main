import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrainDot Assessment",
  description: "BrainDot 30Q education report",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <div className="brand">BrainDot</div>
            <nav className="nav">
              <a href="/">Home</a>
              <a href="/assessment">Assessment</a>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="footer">
            <small>© {new Date().getFullYear()} BrainDot</small>
          </footer>
        </div>
      </body>
    </html>
  );
}
