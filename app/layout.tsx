import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const manrope = localFont({
  src: "../public/fonts/Manrope.ttf",
  weight: "200 800",
  display: "swap",
});
export const metadata: Metadata = {
  title: "Radio Arias · A esta hora, en otra ciudad",
  description:
    "Explorá radios FM de América desde Gran San Juan. Demostración interactiva sin audio.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={manrope.className}>{children}</body>
    </html>
  );
}
import "./geography.css";
