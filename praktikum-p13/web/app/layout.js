export const metadata = { title: "Ringkas pengumuman" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: "32px 20px" }}>
        {children}
      </body>
    </html>
  );
}
