import type { Metadata, Viewport } from "next";
import { Archivo, B612_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const mono = B612_Mono({
  variable: "--font-b612",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const title = `${site.name} | AI for fraud, documents and security`;

export const metadata: Metadata = {
  metadataBase: new URL(`${site.url}/`),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  alternates: { canonical: `${site.url}/` },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${site.url}/`,
    siteName: site.name,
    title,
    description: site.description,
    images: [{ url: `${site.url}/og.png`, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.description,
    images: [`${site.url}/og.png`],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eff3f0" },
    { media: "(prefers-color-scheme: dark)", color: "#130a2b" },
  ],
};

/** Sets the theme before first paint so the page never flashes. */
const bootScript = `(function(){var d=document.documentElement,t;try{t=localStorage.getItem('lamp')}catch(e){}if(t!=='on'&&t!=='off'){t=matchMedia('(prefers-color-scheme: dark)').matches?'on':'off'}d.dataset.lamp=t;d.classList.add('js')})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
