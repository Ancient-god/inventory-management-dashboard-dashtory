import type { Metadata } from "next";
import "./globals.css";
import DashboardWrapper from "./dashboardWrapper";


export const metadata: Metadata = {
  title: "Dashtory | Inventory Intelligence",
  description: "Inventory health and operational analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans">
        <DashboardWrapper>{children}</DashboardWrapper>
      </body>
    </html>
  );
}
