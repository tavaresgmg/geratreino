import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { ClientHeader } from "@/components/navigation/client-header";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "GeraTreino - Treinos Personalizados com IA | A partir de R$ 7,99",
  description: "Crie treinos únicos em 2 minutos com inteligência artificial. Personalizado para seu perfil, objetivos e limitações. Usado por +2.800 pessoas.",
  keywords: ["treino personalizado", "personal trainer", "IA fitness", "gerador de treino", "academia", "musculação"],
  authors: [{ name: "GeraTreino" }],
  creator: "GeraTreino",
  publisher: "GeraTreino",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: defaultUrl,
    title: "GeraTreino - Seu Treino Personalizado com IA",
    description: "Economize horas criando treinos. IA avançada gera treinos únicos baseados no seu perfil em apenas 2 minutos.",
    siteName: "GeraTreino",
  },
  twitter: {
    card: "summary_large_image",
    title: "GeraTreino - Treinos com IA",
    description: "Crie treinos personalizados em 2 minutos",
    creator: "@geratreino",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${geistSans.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="min-h-screen flex flex-col">
            <ClientHeader />
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
