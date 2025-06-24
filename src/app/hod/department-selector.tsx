'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { departmentTypes } from '@/lib/types';

export function DepartmentSelector({
  selectedDepartment,
}: {
  selectedDepartment?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const handleDepartmentChange = (department: string) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    params.set('department', department);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="w-72">
      <Select onValueChange={handleDepartmentChange} value={selectedDepartment}>
        <SelectTrigger className="text-base">
          <SelectValue placeholder="Select a department..." />
        </SelectTrigger>
        <SelectContent>
          {departmentTypes.map((dept) => (
            <SelectItem key={dept} value={dept}>
              {dept}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
