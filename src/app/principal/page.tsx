
import { DashboardPage } from '@/components/dashboard-page';
import { PrincipalDashboardClient } from './principal-dashboard-client';
import { DepartmentSelector } from '@/app/hod/department-selector';
import { departmentTypes, type Department } from '@/lib/types';
import { LeaveFilter } from '@/components/leave/leave-filter';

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
      
  const year = typeof searchParams?.year === 'string' ? searchParams.year : undefined;
  const month = typeof searchParams?.month === 'string' ? searchParams.month : undefined;
  const tab = typeof searchParams?.tab === 'string' ? searchParams.tab : undefined;

  return (
    <DashboardPage
      title="Principal Dashboard"
      actions={
        <div className="flex items-center gap-4">
          <LeaveFilter selectedYear={year} selectedMonth={month} />
          <DepartmentSelector selectedDepartment={department} />
        </div>
      }
    >
      <PrincipalDashboardClient department={department} year={year} month={month} tab={tab} />
    </DashboardPage>
  );
}
