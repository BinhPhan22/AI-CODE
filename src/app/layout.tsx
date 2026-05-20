import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "ViHealth.vn — Sức khoẻ của bạn, được tư vấn bởi AI",
    template: "%s · ViHealth.vn",
  },
  description:
    "Nền tảng sức khoẻ & dinh dưỡng tích hợp AI chat 24/7. Tư vấn cá nhân hoá và gợi ý sản phẩm phù hợp từ Claude AI.",
  keywords: [
    "thực phẩm chức năng",
    "tư vấn sức khoẻ AI",
    "dinh dưỡng",
    "ViHealth",
    "Claude AI",
  ],
  openGraph: {
    title: "ViHealth.vn — Sức khoẻ của bạn, được tư vấn bởi AI",
    description:
      "Hỏi AI bất kỳ câu hỏi nào về dinh dưỡng, thực phẩm chức năng và lối sống lành mạnh.",
    url: "/",
    siteName: "ViHealth.vn",
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ViHealth.vn",
    description: "Tư vấn sức khoẻ cá nhân hoá bởi AI.",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
