import "./globals.css";

export const metadata = {
  title: "NyayaMitra — AI Legal Shield for the Powerless",
  description: "Upload any legal document and AI explains it in simple language, highlights unfair clauses, tells you your rights, and generates response letters.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
