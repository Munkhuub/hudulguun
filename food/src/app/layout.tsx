import type { Metadata, Viewport } from "next";
import { Montserrat, Nunito, Unbounded } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "./(customer)/_components/CartContext";
import { AuthProvider } from "./_providers/AuthProvider";
import { SITE_URL } from "@/lib/brand";
import { SiteContentProvider } from "@/components/SiteContentProvider";
import { getSiteContent } from "@/lib/get-site-content";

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

// Title and description are edited in /admin/content ("Хайлт, Facebook-т харагдах").
export async function generateMetadata(): Promise<Metadata> {
  const { seo, hero } = await getSiteContent();
  const TITLE = seo.title;
  const DESCRIPTION = seo.description;
  return {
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
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${hero.title} — Hudul Guun мэдрэхүйн матт` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og.jpg"] },
  };
}

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const content = await getSiteContent();
  return (
    <html lang="mn">
      <body
        className={`${nunito.variable} ${montserrat.variable} ${unbounded.variable} font-sans antialiased`}
      >
        <SiteContentProvider content={content}>
          <AuthProvider>
            <CartProvider>
              {children}
              <Toaster />
            </CartProvider>
          </AuthProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
