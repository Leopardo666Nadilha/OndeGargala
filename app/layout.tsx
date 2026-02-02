import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "../components/Header/header";
import Footer from "../components/Footer/footer";
import { ReactNode } from "react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jetbrains.variable}`}>
      <body>
        <Header />

        <main className="main-content">{children}</main>

        <Footer />
      </body>
    </html>
  );
}
