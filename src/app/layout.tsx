import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'PriceVerify',
  description: 'Sistema para verificar y comparar precios',
  icons: {
    icon: '/logo-priceverify.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
