// Self-hosted fonts (npm @fontsource): Arabic + Latin, no request to Google.
import "@fontsource/el-messiri/600.css";
import "@fontsource/el-messiri/700.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/raleway/500.css";
import "@fontsource/raleway/600.css";
import "./globals.css";

export const metadata = {
  title: "Brown Sugar – بومهل | خمّم واربح",
  description:
    "Brown Sugar جاي لبومهل! خمّم نهار الافتتاح واربح عشاء لزوز.",
  openGraph: {
    title: "Brown Sugar – بومهل | خمّم واربح",
    description: "خمّم نهار الافتتاح واربح عشاء لزوز!",
    locale: "ar_TN",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1c0d06",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar-TN" dir="rtl">
      <body>{children}</body>
    </html>
  );
}