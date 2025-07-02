
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import type { Department, Hod } from '@/lib/types';

export function BackToDashboardButton() {
  const [dashboardUrl, setDashboardUrl] = useState<string | null>(null);

  useEffect(() => {
    const role = sessionStorage.getItem('authenticated_user_role');
    let url: string | null = null;
    let department: Department | string | null = null;

    if (role === 'faculty') {
      department = sessionStorage.getItem('authenticated_faculty_Department');
      url = department ? `/faculty?department=${encodeURIComponent(department)}` : '/faculty';
    } else if (role === 'hod') {
      const hodString = sessionStorage.getItem('authenticated_hod');
      if (hodString) {
        try {
          const hod: Hod = JSON.parse(hodString);
          department = hod.department;
          url = `/hod?department=${encodeURIComponent(department)}`;
        } catch (e) {
            console.error('Error parsing HOD data from sessionStorage', e);
            url = '/hod';
        }
      } else {
        url = '/hod';
      }
    } else if (role === 'principal') {
      department = sessionStorage.getItem('authenticated_principal_department');
      url = department ? `/principal?department=${encodeURIComponent(department)}` : '/principal';
    } else {
        // Fallback for no role or unknown role
        url = '/';
    }

    setDashboardUrl(url);
  }, []);

  if (!dashboardUrl) {
    // Show a disabled button while useEffect runs, to prevent layout shift
    return (
      <Button variant="outline" disabled>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Button>
    );
  }

  return (
    <Button asChild variant="outline">
      <Link href={dashboardUrl}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Link>
    </Button>
  );
}
