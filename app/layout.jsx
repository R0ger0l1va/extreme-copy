import site from '../content/site.json';
import './globals.css';

export const metadata = site.metadata;
export const viewport = { themeColor: site.theme.background };

export default function RootLayout({ children }) {
  const { background, surface, border, text, muted, accent } = site.theme;
  const colors = {
    '--bg': background,
    '--panel': surface,
    '--line': border,
    '--text': text,
    '--muted': muted,
    '--accent': accent,
  };

  return (
    <html lang={site.language} style={colors}>
      <body>{children}</body>
    </html>
  );
}
