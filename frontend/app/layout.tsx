import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MovieHub - Stream Movies & TV Shows",
  description: "Watch your favorite movies and TV shows. A premium streaming experience optimized for African users.",
  keywords: "movies, streaming, tv shows, entertainment, african content",
  authors: [{ name: "MovieHub" }],
  openGraph: {
    title: "MovieHub - Stream Movies & TV Shows",
    description: "Watch your favorite movies and TV shows. A premium streaming experience optimized for African users.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <AuthProvider>{children}</AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
