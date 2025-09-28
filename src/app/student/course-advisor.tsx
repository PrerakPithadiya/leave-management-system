
'use client';

import { useState } from 'react';
import type { Student } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { suggestCourses } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CourseSuggestion {
    courseName: string;
    reason: string;
}

export function CourseAdvisor({ student }: { student: Omit<Student, 'password'> }) {
  const [suggestions, setSuggestions] = useState<CourseSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [interests, setInterests] = useState('');
  const { toast } = useToast();

  const handleSuggestCourses = async () => {
    if (!interests) {
        toast({
            variant: 'destructive',
            title: 'Interests Required',
            description: 'Please enter at least one topic of interest.',
        });
        return;
    }

    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await suggestCourses({ 
          studentName: student.name, 
          department: student.department,
          interests,
        });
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
            <CardDescription className="pt-1.5">
                Get personalized recommendations for elective courses based on your interests.
            </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="interests">What do you want to learn about?</Label>
                <Input 
                    id="interests"
                    placeholder="e.g., machine learning, sustainable design, creative writing"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    disabled={isLoading}
                />
            </div>
            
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
                </div>
            ) : null}

            <Button onClick={handleSuggestCourses} disabled={isLoading || !interests} className="w-full">
                <Sparkles className="mr-2 h-4 w-4" />
                {suggestions.length > 0 ? 'Suggest Again' : 'Suggest Courses'}
            </Button>
        </CardContent>
    </Card>
  </change>
  <change>
    <file>src/ai/tools/serper-search.ts</file>
    <content><![CDATA[
'use server';
/**
 * @fileoverview A Genkit tool for performing web searches using the Serper API.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SerperSearchInputSchema = z.object({
  query: z.string().describe('The search query.'),
});

// This schema is a simplified version of the full Serper API response.
// We are primarily interested in the organic search results.
const SerperSearchOutputSchema = z.object({
  organic: z.array(z.object({
    title: z.string().optional(),
    link: z.string().optional(),
    snippet: z.string().optional(),
    position: z.number().optional(),
  })).optional(),
});


export const searchSerper = ai.defineTool(
  {
    name: 'searchSerper',
    description: 'Performs a web search using the Serper.dev API to find real-time information, articles, and trends on a given topic. Useful for enriching academic course recommendations with current information.',
    inputSchema: SerperSearchInputSchema,
    outputSchema: SerperSearchOutputSchema,
  },
  async (input) => {
    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey) {
      throw new Error('SERPER_API_KEY is not defined in environment variables.');
    }

    try {
      // NOTE: This is a placeholder for the actual fetch call.
      // In a real environment, you would use 'node-fetch' or a similar library.
      console.log(`Simulating Serper API call for query: ${input.query}`);
      const response = await fetch('https://google.serper.dev/search', {
        method: 'POST',
        headers: {
          'X-API-KEY': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ q: input.query }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Serper API request failed:', errorBody);
        throw new Error(`Serper API request failed with status ${response.status}`);
      }

      return await response.json();
      
    } catch (error) {
      console.error('Error calling Serper API:', error);
      // Return a structured error or an empty result so the flow can continue.
      return { organic: [] };
    }
  }
);
