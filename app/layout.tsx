import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "margincalc.in — F&O Tax & Charges Calculator for Indian Traders",
  description: "Free, accurate F&O charges, STT, turnover & tax calculators. Know your real net P&L and tax liability. India's first AI-powered F&O tax intelligence platform.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-950">
        <nav className="border-b bg-white/95 backdrop-blur-xl sticky top-0 z-50">
          <div className="mx-auto max-w-6xl px-6 flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white font-bold text-xl tracking-tighter shadow-lg group-hover:scale-105 transition-transform">
                M
              </div>
              <div>
                <div className="font-semibold tracking-[-1.5px] text-xl">margincalc</div>
                <div className="text-[9px] text-emerald-600 -mt-1 font-mono">.IN</div>
              </div>
            </Link>
            <div className="flex items-center gap-8 text-sm font-medium">
              <Link href="/calculators" className="text-zinc-600 hover:text-zinc-950 transition-colors">Calculators</Link>
              <a href="/#ai" className="text-zinc-600 hover:text-zinc-950 transition-colors">AI Planner</a>
              <a href="/#pricing" className="text-zinc-600 hover:text-zinc-950 transition-colors">Pricing</a>
              <Link 
                href="/" 
                className="px-5 py-2 rounded-2xl bg-zinc-950 text-white text-xs font-semibold hover:bg-black transition-all active:scale-[0.985]"
              >
                Start for free
              </Link>
            </div>
          </div>
        </nav>
        {children}
        <Toaster position="top-center" richColors closeButton />
        <footer className="border-t bg-white py-8 text-center text-xs text-zinc-500">
          <div className="mx-auto max-w-6xl px-6 flex flex-col md:flex-row items-center justify-between gap-2">
            <div>© margincalc.in — Built for Indian F&O traders</div>
            <div>Not financial or tax advice • Data calculated in real time</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
