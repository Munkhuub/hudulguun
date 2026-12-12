import type { Metadata, Viewport } from "next";
import { Montserrat, Nunito, Unbounded } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "./(customer)/_components/CartContext";
import { AuthProvider } from "./_providers/AuthProvider";
import { SITE_URL } from "@/lib/brand";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic", "cyrillic-ext"], // ext = Mongolian ү, ө
  display: "swap",
});

// Headings: geometric sans with Mongolian Cyrillic (ү, ө live in cyrillic-ext)
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});

// Logo wordmark only
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic", "cyrillic-ext"], // ext = Mongolian ү, ө
  display: "swap",
});

const TITLE = "Hudul Guun — Хүүхдийн хөгжлийг дэмжих тоглоом, хэрэгсэл";
const DESCRIPTION =
  "Хүүхдийн мэдрэхүй, тэнцвэр, булчингийн хөгжлийг тоглоомоор дэмжих хэрэгслүүд. EN71, GB 6675 стандарттай. Улаанбаатарт хүргэлттэй.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s — Hudul Guun" },
  description: DESCRIPTION,
  applicationName: "Hudul Guun",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "mn_MN",
    url: "/",
    siteName: "Hudul Guun",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Өвөл ч гэсэн гэртээ хөдөлгөөнтэй тоглоё — Hudul Guun мэдрэхүйн матт" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body
        className={`${nunito.variable} ${montserrat.variable} ${unbounded.variable} font-sans antialiased`}
      >
        <AuthProvider>
          <CartProvider>
            {children}
            <Toaster />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
