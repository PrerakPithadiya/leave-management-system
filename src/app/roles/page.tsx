
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookUser, GraduationCap, School, UserCog } from "lucide-react";
import Link from "next/link";

export default function RoleSelectionPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold text-primary font-headline">Noble University</h1>
        <p className="text-lg text-muted-foreground mt-2">
          Select Your Role to Continue
        </p>
      </header>
      <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl w-full px-4">
        <RoleCard
          role="Student"
          description="Access student services and resources."
          href="/student"
          icon={<School className="w-8 h-8 text-primary" />}
        />
        <RoleCard
          role="Faculty"
          description="Submit and track your leave requests."
          href="/faculty"
          icon={<BookUser className="w-8 h-8 text-primary" />}
        />
        <RoleCard
          role="HOD"
          description="Review and manage leave for your department."
          href="/hod"
          icon={<UserCog className="w-8 h-8 text-primary" />}
        />
        <RoleCard
          role="Principal"
          description="Oversee and finalize all leave approvals."
          href="/principal"
          icon={<GraduationCap className="w-8 h-8 text-primary" />}
        />
      </main>
      <footer className="mt-16 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Noble University. All rights reserved.</p>
      </footer>
    </div>
  );
}

function RoleCard({ role, description, href, icon }: { role: string; description: string; href: string; icon: React.ReactNode; }) {
  return (
    <Card className="hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center gap-4">
        {icon}
        <CardTitle className="font-headline">{role}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-4">{description}</p>
        <Button asChild className="w-full">
          <Link href={href}>Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" /></Link>
        </Button>
      </CardContent>
    </Card>
  );
}
