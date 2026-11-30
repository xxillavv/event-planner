import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { Providers } from "~/shared/providers";

export const metadata: Metadata = {
  title: "Event Planner",
  description: "Plan and manage your events",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin", "cyrillic"],
  variable: "--font-geist",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={geist.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
