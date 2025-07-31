import Header from "@/components/custom/header";
import { SessionTimeout } from "@/components/custom/session-timeout";
import { ReactNode } from "react";

interface HomeLayoutProps {
  children: ReactNode;
}

export default function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <SessionTimeout timeoutMinutes={24 * 60} warningMinutes={5} />
      <Header />

      {/* Main Content */}
      <main className="flex-1 container mx-auto pt-6">{children}</main>
    </div>
  );
}
