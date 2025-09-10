
import { departmentTypes, type Department } from '@/lib/types';
import { StudentDashboardClient } from './student-dashboard-client';

export default function StudentDashboard({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const departmentParam = searchParams?.department;
  const department =
    typeof departmentParam === 'string' &&
    departmentTypes.includes(departmentParam as any)
      ? (departmentParam as Department)
      : undefined;

  return (
      <StudentDashboardClient department={department} />
  );
}
