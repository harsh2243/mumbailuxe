import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SessionProvider from "@/components/SessionProvider";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#102C5E",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Mumbai Luxe Stays | Handpicked Luxury & Boutique Hotels in Mumbai",
    template: "%s | Mumbai Luxe Stays",
  },
  description:
    "Book luxury and boutique hotels across Andheri, Bandra, BKC, Juhu, Colaba, and Mumbai Airport. 100% verified rooms, best rates, and instant phone confirmation.",
  keywords: [
    "hotels in mumbai",
    "luxury hotels mumbai",
    "hotels in andheri",
    "hotels in bandra",
    "hotels in bkc",
    "hotels near mumbai airport",
    "couple friendly hotels mumbai",
    "boutique hotels mumbai",
  ],
  authors: [{ name: "Mumbai Luxe Stays" }],
  creator: "Mumbai Luxe Stays",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Mumbai Luxe Stays",
    title: "Mumbai Luxe Stays | Handpicked Luxury & Boutique Hotels in Mumbai",
    description:
      "Curated luxury stays across Mumbai's prime business and coastal areas. Book online or call concierge for manual confirmation.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Mumbai Luxe Stays",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mumbai Luxe Stays | Handpicked Luxury Hotels in Mumbai",
    description:
      "Handpicked hotels in Mumbai with 24/7 concierge and direct manual phone confirmation.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakartaSans.variable} ${playfair.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
        <SessionProvider>
          <Navbar />
          <main className="flex-1 pb-16 lg:pb-0">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
