import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/shared/auth-provider";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "KlinikKu — Booking Jadwal Periksa Online",
  description:
    "Booking jadwal periksa dokter dan poli di klinik dengan mudah, cepat, dan tanpa antre.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={cn("h-full", "antialiased", figtree.variable, "font-sans")}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
        {children}
        <Toaster richColors position="top-center" />
        </AuthProvider>
      </body>
    </html>
  );
}