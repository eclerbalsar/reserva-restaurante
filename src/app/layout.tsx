import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Restaurant Booking App",
  description: "Reservas y puntos de lealtad",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-200 flex justify-center min-h-screen`}>
        <main className="w-full max-w-md bg-white min-h-screen shadow-xl relative overflow-x-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}