
'use client';

import { DashboardPage } from '@/components/dashboard-page';

export function StudentDashboardClient() {
  return (
    <DashboardPage
      title="Student Dashboard"
    >
        <div className="text-center py-16 border-2 border-dashed rounded-lg bg-card">
            <h3 className="text-2xl font-bold text-primary">Welcome, Students!</h3>
            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                This portal is under construction. Exciting features for course registration, grade viewing, and campus event updates are coming soon!
            </p>
        </div>
    </DashboardPage>
  );
}
