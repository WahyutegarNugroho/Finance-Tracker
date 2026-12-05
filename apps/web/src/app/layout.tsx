import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, Bricolage_Grotesque, Playfair_Display } from "next/font/google";
import Providers from "@/components/Providers";
import "material-symbols/outlined.css";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FinTrack - Personal Finance Management",
  description: "Fast, private personal finance ledger to track income, expenses, and category budgets.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FinTrack",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={`${inter.variable} ${bricolage.variable} ${playfair.variable} antialiased`} suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/Deacon-Black.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Graphik-Regular.otf" as="font" type="font/otf" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://identitytoolkit.googleapis.com" />
        <link rel="preconnect" href="https://securetoken.googleapis.com" />
        <link rel="dns-prefetch" href="https://identitytoolkit.googleapis.com" />
        <link rel="dns-prefetch" href="https://securetoken.googleapis.com" />
      </head>
      <body className="bg-background text-on-background font-body-lg text-body-lg min-h-screen flex flex-col relative overflow-x-hidden transition-colors duration-300">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#39E75F] focus:text-[#08110A] focus:font-display focus:font-extrabold focus:text-xs focus:uppercase focus:tracking-wider focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#08110A]"
        >
          Skip to main content
        </a>
        <Providers nonce={nonce}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
