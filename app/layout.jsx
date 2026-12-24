import "./globals.css";

export const metadata = {
  title: "Student Result Portal",
  description: "Student results from Supabase",
  icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
