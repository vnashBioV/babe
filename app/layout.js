export const metadata = {
  title: "For My Baby Girl",
  description: "A tiny love letter in motion",
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}