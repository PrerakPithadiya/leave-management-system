import { DashboardPage } from '@/components/dashboard-page';
import { DepartmentSelector } from '@/app/hod/department-selector';
import { departmentTypes, type Department } from '@/lib/types';
import { FacultyDashboardClient } from './faculty-dashboard-client';

export default function FacultyDashboard({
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
    <DashboardPage
      title="Faculty Dashboard"
      actions={<DepartmentSelector selectedDepartment={department} />}
    >
      <FacultyDashboardClient department={department} />
    </DashboardPage>
  );
}
