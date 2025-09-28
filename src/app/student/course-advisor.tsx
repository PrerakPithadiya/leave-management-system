
'use client';

import { useState } from 'react';
import type { Student } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { suggestCourses } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

interface CourseSuggestion {
    courseName: string;
    reason: string;
}

export function CourseAdvisor({ student }: { student: Omit<Student, 'password'> }) {
  const [suggestions, setSuggestions] = useState<CourseSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggestCourses = async () => {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await suggestCourses({ studentName: student.name, department: student.department });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error('Failed to get course suggestions:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch course suggestions. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Wand2 className="w-6 h-6 text-primary" />
                AI Course Advisor
            </CardTitle>
            <CardDescription>
                Get personalized recommendations for elective courses you might enjoy.
            </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-6">
            {isLoading ? (
                <div className="flex justify-center items-center h-32">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            ) : suggestions.length > 0 ? (
                <div className="text-left space-y-4">
                    {suggestions.map((course, index) => (
                        <div key={index} className="p-4 rounded-lg bg-background border">
                            <h4 className="font-semibold text-primary">{course.courseName}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{course.reason}</p>
                        </div>
                    ))}
                     <Button onClick={handleSuggestCourses} className="w-full mt-4">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Suggest Again
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-32 space-y-4">
                    <p className="text-muted-foreground">Click the button to get AI-powered course suggestions!</p>
                    <Button onClick={handleSuggestCourses}>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Suggest Courses
                    </Button>
                </div>
            )}
        </CardContent>
    </Card>
  );
}
