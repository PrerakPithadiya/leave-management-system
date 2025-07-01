import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1 flex flex-col items-center justify-center text-center p-4">
        <h1 className="text-2xl font-light text-muted-foreground tracking-widest uppercase">
          Welcome to
        </h1>
        <h2 className="text-6xl font-bold text-primary mt-2 font-headline">
          Noble University
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Empowering future leaders through excellence in education and research.
          Our faculty leave management portal helps us streamline our administrative processes.
        </p>
        <div className="mt-10">
          <Button asChild size="lg" className="text-lg py-7 px-8">
            <Link href="/roles">
              Proceed to Login <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </main>
      <footer className="w-full text-center text-muted-foreground text-sm py-6">
        <p>&copy; {new Date().getFullYear()} Noble University. All rights reserved.</p>
      </footer>
    </div>
  );
}
