import type { Metadata } from "next";
import { Russo_One, Chakra_Petch } from "next/font/google";
import { AuthProvider } from "@/providers/AuthProvider";
import "./globals.css";

const russoOne = Russo_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-russo-one",
});

const chakraPetch = Chakra_Petch({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-chakra-petch",
});

export const metadata: Metadata = {
  title: "VTuber Network - Mạng xã hội & Chợ giao dịch VTuber",
  description: "Nền tảng mạng xã hội và marketplace tích hợp tối ưu cho cộng đồng VTuber và người hâm mộ. Khám phá các mô hình Live2D, dịch vụ rigging, overlay và kết nối với VTuber yêu thích.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${russoOne.variable} ${chakraPetch.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-dark text-text-main font-body">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
