import type { Metadata, Viewport } from 'next';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ugaao.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Ugaao — grow something while you work',
    template: '%s — Ugaao',
  },
  description:
    'A focus timer that lives in a browser tab. Pick a plant, pick a way of working, and stay in the tab. No account, nothing leaves your browser.',
  applicationName: 'Ugaao',
  openGraph: {
    type: 'website',
    siteName: 'Ugaao',
    title: 'Ugaao — grow something while you work',
    description:
      'Pick a plant, pick a way of working, and stay in the tab. No account, nothing leaves your browser.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f4ee' },
    { media: '(prefers-color-scheme: dark)', color: '#12150f' },
  ],
};

/* Runs before first paint so a stored theme override never flashes. §8.4 */
const themeScript = `(function(){try{var r=JSON.parse(localStorage.getItem('ugaao.v1')||'null');var t=r&&r.settings&&r.settings.theme;if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
