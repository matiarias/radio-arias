import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const dmSans = localFont({
  src: "../public/fonts/DMSans.ttf",
  weight: "100 1000",
  display: "swap",
});
export const metadata: Metadata = {
  title: "Radio Arias · A esta hora, en otra ciudad",
  description:
    "Explorá radios FM de América desde Gran San Juan. Directorio interactivo sin audio.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}
import "./geography.css";
