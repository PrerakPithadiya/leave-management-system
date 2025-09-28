
'use client';

import { useEffect, useState } from 'react';
import { getAnnouncements } from '@/app/actions';
import type { Department } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Megaphone } from 'lucide-react';
import { format } from 'date-fns';

interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  department?: Department | 'All';
}

export function Announcements({ department }: { department: Department }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchAnnouncements() {
      setIsLoading(true);
      try {
        const data = await getAnnouncements(department);
        setAnnouncements(data);
      } catch (error) {
        console.error('Failed to fetch announcements:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchAnnouncements();
  }, [department]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-primary" />
            Announcements
        </CardTitle>
        <CardDescription>Latest news and updates.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : announcements.length === 0 ? (
            <p className="text-muted-foreground text-center py-10">No announcements right now.</p>
          ) : (
            <div className="space-y-6">
              {announcements.map((item) => (
                <div key={item.id}>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{item.content}</p>
                  <p className="text-xs text-muted-foreground/70 mt-2">{format(new Date(item.date), 'MMM d, yyyy')}</p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
