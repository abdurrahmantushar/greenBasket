import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GreenBasket",
  description: "Smart Grocery Marketplace & Delivery System",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#202820] antialiased">
        {children}
      </body>
    </html>
  );
}
