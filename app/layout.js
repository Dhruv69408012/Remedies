import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { LanguageProvider } from '@/context/LanguageContext';

export const metadata = {
  title: 'Sanjeevini — Natural Remedies & Products',
  description: 'Discover traditional natural remedies and herbal products. Browse, select, and learn about time-tested treatments.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <LanguageProvider>
          <CartProvider>
            <div className="orb orb-1" />
            <div className="orb orb-2" />
            {children}
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
