import type { Metadata } from "next";
import { Inter, Source_Code_Pro } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-source-code-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} — Enterprise Inventory Management SaaS`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "Unified multi-warehouse inventory management, purchasing, sales, GST invoicing, and stock ledger platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${sourceCodePro.variable}`}>
      <body className="font-sans antialiased bg-[#f8fafc] text-[#0f172a]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
