import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Chambers — A cell for men to fight the noonday demon",
  description:
    "A daily rule of life, prayer, and brotherhood app built around the desert fathers' discipline of praktike.",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Chambers", statusBarStyle: "black" },
};

export const viewport: Viewport = { themeColor: "#0B0B09", width: "device-width", initialScale: 1 };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
