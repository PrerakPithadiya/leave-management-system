import type { ReactNode } from "react";
import { Header } from "@/components/header";

interface DashboardPageProps {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function DashboardPage({ title, children, actions }: DashboardPageProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header title={title} />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold tracking-tight font-headline">{title}</h2>
            {actions && <div className="flex items-center gap-2">{actions}</div>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
