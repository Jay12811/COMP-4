export const metadata = {
  title: "AI Image Caption Generator",
  description: "Upload any image and generate catchy captions with style options.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-ink text-white min-h-screen">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(1200px_600px_at_10%_-10%,rgba(139,92,246,0.18),transparent_40%),radial-gradient(1000px_500px_at_100%_10%,rgba(34,211,238,0.18),transparent_40%)]" />
        {children}
      </body>
    </html>
  );
}
