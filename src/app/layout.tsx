import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "TokenFlow — Buy & Sell AI API Credits",
  description:
    "The marketplace for unused AI API credits. Buy discounted credits from OpenAI, Anthropic, and Gemini — or sell your unused allocation.",
  keywords: ["AI credits", "API credits", "OpenAI", "Anthropic", "marketplace"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-white/[0.06] py-8 mt-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-indigo-400 font-bold text-lg">TokenFlow</span>
                    <span className="text-gray-600 text-sm">— the AI credits marketplace</span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    © {new Date().getFullYear()} TokenFlow. Built for developers.
                  </p>
                </div>
              </div>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
