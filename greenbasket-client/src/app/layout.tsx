import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart/cart-context";
import ChatButton from "@/components/chatbot/ChatButton";

export const metadata: Metadata = {
  title: "GreenBasket",
  description: "Smart Grocery Marketplace & Delivery System",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#202820] antialiased">
        <CartProvider>
          <ChatButton />
          {children}
        </CartProvider>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
