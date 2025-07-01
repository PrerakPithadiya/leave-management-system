import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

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
      <div className="w-full">
        <Image
          src="https://placehold.co/1920x600.png"
          alt="Noble University Campus"
          width={1920}
          height={600}
          className="object-cover w-full h-64 md:h-96"
          data-ai-hint="university campus"
        />
      </div>
      <footer className="w-full py-6 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Noble University. All rights reserved.</p>
      </footer>
    </div>
  );
}
