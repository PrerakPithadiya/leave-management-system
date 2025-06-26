import { DashboardPage } from '@/components/dashboard-page';
import { DepartmentSelector } from './department-selector';
import { departmentTypes, type Department } from '@/lib/types';
import { HodDashboardClient } from './hod-dashboard-client';

export default function HODDashboard({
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
      title="HOD Dashboard"
      actions={<DepartmentSelector selectedDepartment={department} />}
    >
      <HodDashboardClient department={department} />
    </DashboardPage>
  );
}
