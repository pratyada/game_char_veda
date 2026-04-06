import './globals.css';

export const metadata = {
  title: 'RIG VEDA - Veda\'s Learning Adventure',
  description: 'An interactive learning game for kids - Match, Learn & Play!',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'RIG VEDA',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🕉️</text></svg>" />
      </head>
      <body className="font-body antialiased">
        {children}
      </body>
    </html>
  );
}
