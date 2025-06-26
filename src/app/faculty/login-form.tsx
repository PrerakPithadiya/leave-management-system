'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkPassword } from '@/lib/auth';
import type { Department } from '@/lib/types';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { KeyRound, Loader2 } from 'lucide-react';

interface LoginFormProps {
  department: Department;
  onLoginSuccess: () => void;
}

const formSchema = z.object({
  password: z.string().min(1, { message: 'Password is required.' }),
});

export function LoginForm({ department, onLoginSuccess }: LoginFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { password: '' },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const isValid = checkPassword(department, values.password);

    if (isValid) {
      toast({
        title: 'Login Successful',
        description: `You are now logged into the ${department} portal.`,
      });
      onLoginSuccess();
    } else {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Incorrect password. Please try again.',
      });
      form.reset();
    }
    setIsSubmitting(false);
  }

  return (
    <div className="flex justify-center items-center py-16">
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                    <KeyRound className="w-8 h-8 text-primary"/>
                </div>
                <CardTitle>Department Login</CardTitle>
                <CardDescription>
                    Enter the password for the <br/> <span className="font-semibold text-primary">{department}</span> department.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="Enter department password" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" className="w-full" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Login
                    </Button>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  );
}
