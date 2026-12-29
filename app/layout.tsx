import type { Metadata, Viewport } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";
import IconSprite from "@/components/IconSprite";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: "Westmango Agro Exports LLP — Alphonso mango pulp, fruit products & exports",
  description:
    "Westmango Agro Exports LLP, Rajapur, Ratnagiri. Wholesalers and retailers of Alphonso mango pulp, juices, jams, freeze-dried fruits and coconut products.",
  openGraph: {
    title: "Westmango Agro Exports LLP",
    description:
      "From Konkan farms to wholesale, retail and export — Alphonso mango pulp and fruit products.",
  },
};

const organisationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Westmango Agro Exports LLP",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  description:
    "Wholesalers and retailers of Alphonso mango pulp and fruit products, based in Rajapur, Ratnagiri.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Unit no. 1228, Dhopeshwar, Girmadevikond",
    addressLocality: "Rajapur",
    addressRegion: "Ratnagiri",
    postalCode: "416702",
    addressCountry: "IN",
  },
};

export const viewport: Viewport = {
  themeColor: "#F4A300",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${poppins.variable}`}>
      <body className="font-sans" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organisationLd) }}
        />
        <IconSprite />
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
