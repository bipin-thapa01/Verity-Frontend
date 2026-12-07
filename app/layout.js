import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Compare Prices on Daraz & Hamrobazaar | Verisk",
    template: "%s | Verisk",
  },
  description:
    "Compare products across Daraz Nepal and Hamrobazaar. Explore prices, ratings, seller details, and trust signals to make a more informed choice.",
  applicationName: "Verisk",
  category: "shopping",
  keywords: [
    "product comparison Nepal",
    "Daraz Nepal",
    "Hamrobazaar",
    "compare product prices",
    "online shopping Nepal",
  ],
  openGraph: {
    title: "Compare Prices on Daraz & Hamrobazaar",
    description:
      "Compare prices, ratings, seller details, and trust signals from Daraz Nepal and Hamrobazaar.",
    siteName: "Verisk",
    locale: "en_NP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Compare Prices on Daraz & Hamrobazaar",
    description:
      "Compare prices, ratings, seller details, and trust signals from Daraz Nepal and Hamrobazaar.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
