
'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useState, useEffect } from 'react';

const months = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export function LeaveFilter({
  selectedYear,
  selectedMonth,
  disabled,
}: {
  selectedYear?: string;
  selectedMonth?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [yearInput, setYearInput] = useState(selectedYear || '');

  useEffect(() => {
    // Sync input with URL search param
    setYearInput(selectedYear || '');
  }, [selectedYear]);

  const handleYearInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setYearInput(e.target.value);
  };

  const applyYearFilter = () => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    const yearRegex = /^\d{4}$/;

    if (yearInput.trim() === '') {
      params.delete('year');
      params.delete('month'); // Clear month if year is cleared
    } else if (yearRegex.test(yearInput.trim())) {
      params.set('year', yearInput.trim());
    } else {
      // Revert to old value if input is invalid
      setYearInput(selectedYear || '');
      return;
    }
    router.push(`${pathname}?${params.toString()}`);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
          applyYearFilter();
          // Blur the input to prevent multiple submissions
          e.currentTarget.blur();
      }
  }

  const handleMonthChange = (value: string) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (value === 'all') {
      params.delete('month');
    } else {
      params.set('month', value);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        placeholder="Year"
        value={yearInput}
        onChange={handleYearInputChange}
        onBlur={applyYearFilter}
        onKeyDown={handleKeyDown}
        className="w-32"
        aria-label="Filter by year"
        disabled={disabled}
      />
      <Select
        onValueChange={handleMonthChange}
        value={selectedMonth}
        disabled={disabled || !selectedYear}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Months</SelectItem>
          {months.map((month) => (
            <SelectItem key={month.value} value={month.value}>
              {month.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
