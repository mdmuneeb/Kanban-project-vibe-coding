import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meridian | Kanban Workspace",
  description: "Focused, vibrant Kanban board for modern project execution.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col selection:bg-indigo-500/20 selection:text-indigo-700 dark:selection:bg-indigo-400/30 dark:selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
