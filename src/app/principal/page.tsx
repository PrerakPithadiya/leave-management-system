import { DashboardPage } from '@/components/dashboard-page';
import { PrincipalDashboardClient } from './principal-dashboard-client';
import { DepartmentSelector } from '@/app/hod/department-selector';
import { departmentTypes, type Department } from '@/lib/types';

export default function PrincipalDashboard({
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
      title="Principal Dashboard"
      actions={<DepartmentSelector selectedDepartment={department} />}
    >
      <PrincipalDashboardClient department={department} />
    </DashboardPage>
  );
}
