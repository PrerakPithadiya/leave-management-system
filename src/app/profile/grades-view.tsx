
'use client';

import { useEffect, useState } from 'react';
import { getStudentGrades } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookCheck, Loader2 } from 'lucide-react';
import type { StudentGrades } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export function GradesView({ studentId, department }: { studentId: string, department: string }) {
  const [grades, setGrades] = useState<StudentGrades | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchGrades() {
      setIsLoading(true);
      try {
        const gradesData = await getStudentGrades(studentId);
        setGrades(gradesData);
      } catch (error) {
        console.error("Failed to fetch grades:", error);
      } finally {
        setIsLoading(false);
      }
    }

    // Only fetch grades for CSE department for now
    if (department === 'Computer Science and Engineering (CSE)') {
      fetchGrades();
    } else {
      setIsLoading(false);
    }
  }, [studentId, department]);

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    <BookCheck className="w-6 h-6 text-primary" />
                    My Grades
                </CardTitle>
                <CardDescription>Loading your grade history...</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center items-center h-48">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </CardContent>
        </Card>
    );
  }

  if (!grades) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-3">
                    <BookCheck className="w-6 h-6 text-primary" />
                    My Grades
                </CardTitle>
                <CardDescription>Grade information is not available for your department yet.</CardDescription>
            </CardHeader>
        </Card>
    );
  }
  
  const defaultAccordionValue = `semester-${grades.semesters.length}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
            <BookCheck className="w-6 h-6 text-primary" />
            My Grades
        </CardTitle>
        <CardDescription>A semester-wise summary of your grades.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue={defaultAccordionValue}>
            {grades.semesters.map((semester) => (
                <AccordionItem value={`semester-${semester.semester}`} key={semester.semester}>
                    <AccordionTrigger className="text-lg font-semibold">Semester {semester.semester}</AccordionTrigger>
                    <AccordionContent>
                        <ScrollArea className="max-h-96">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Course</TableHead>
                                  <TableHead className="text-right">Grade</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {semester.subjects.map((subject) => {
                                  const [code, ...nameParts] = subject.name.split(' - ');
                                  const name = nameParts.join(' - ');
                                  return (
                                    <TableRow key={subject.name}>
                                      <TableCell>
                                        <div className="font-medium text-foreground">{name}</div>
                                        <div className="text-xs text-muted-foreground">{code}</div>
                                      </TableCell>
                                      <TableCell className="text-right font-semibold">{subject.grade}</TableCell>
                                    </TableRow>
                                  )
                                })}
                              </TableBody>
                            </Table>
                        </ScrollArea>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}

    