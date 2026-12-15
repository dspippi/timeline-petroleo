import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { TimelineSyncProvider } from "@/context/TimelineSyncContext";
import { SettingsProvider } from "@/context/SettingsContext";
import { CategoriesProvider } from "@/context/CategoriesContext";
import { listCategories } from "@/lib/categories";
import { SITE_URL } from "@/lib/siteUrl";
import { ThemeApplicator } from "@/components/ui/ThemeApplicator";

// Plus Jakarta Sans is the closest Google Font to Aptos (Microsoft's humanist sans-serif)
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Geopolítica da Energia",
    template: "%s | Geopolítica da Energia",
  },
  description:
    "Estudos interativos independentes sobre a geopolítica do petróleo, do gás e dos biocombustíveis: atlas do Brasil, da Rússia, do Oriente Médio e dos Estados Unidos, Atlas Mundial integrado, Atlas Geográfico e Linha do Tempo do Petróleo.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Geopolítica da Energia",
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    google: "uPJ41I9rL3gBtLUvF77owQnmEZJ0MACZYP-iUTTscHU",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const categories = listCategories();

  return (
    <html lang="pt-BR" className={plusJakartaSans.variable}>
      <body className={`${plusJakartaSans.className} antialiased`}>
        <CategoriesProvider initialCategories={categories}>
          <SettingsProvider>
            <ThemeApplicator />
            <TimelineSyncProvider>{children}</TimelineSyncProvider>
          </SettingsProvider>
        </CategoriesProvider>
      </body>
    </html>
  );
}
