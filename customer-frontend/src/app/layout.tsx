import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
export const metadata: Metadata = { title: "Stay Safe Hotels", description: "Find a comfortable Stay Safe Hotels property." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><Header />{children}<footer>Demonstration website · Fixture data only · Phase 1</footer></body></html>; }
