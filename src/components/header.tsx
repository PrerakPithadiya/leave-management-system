
import Link from "next/link";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu, University } from "lucide-react";

export function Header({ title }: { title: string }) {
  const navItems = [
    { name: "Student", href: "/student" },
    { name: "Faculty", href: "/faculty" },
    { name: "HOD", href: "/hod" },
    { name: "Principal", href: "/principal" },
  ];

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between w-full h-16 px-4 border-b shrink-0 bg-gradient-to-b from-background/10 via-background/50 to-background/80 backdrop-blur-xl">
      <div className="flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2">
          <University className="w-6 h-6 text-primary" />
          <span className="text-lg font-semibold text-primary font-headline">Noble University</span>
        </Link>
        <h1 className="hidden md:block text-xl font-semibold text-foreground/80">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <nav className="hidden md:flex gap-2">
          {navItems.map((item) => (
            <Button key={item.name} variant="ghost" asChild>
              <Link href={item.href}>{item.name}</Link>
            </Button>
          ))}
        </nav>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="md:hidden">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <div className="grid gap-4 py-6">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <University className="w-6 h-6 text-primary" />
                <span className="text-lg font-semibold text-primary font-headline">Noble University</span>
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="flex w-full items-center py-2 text-lg font-semibold"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
