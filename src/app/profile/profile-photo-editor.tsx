
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { updateUserProfilePhoto } from '../actions';
import type { Department } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';


interface ProfilePhotoEditorProps {
  role: 'faculty' | 'hod' | 'principal';
  username: string;
  department?: Department;
  currentPhotoUrl?: string;
  name: string;
}

const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
};

export function ProfilePhotoEditor({ role, username, department, currentPhotoUrl, name }: ProfilePhotoEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({
          variant: 'destructive',
          title: 'File Too Large',
          description: 'Please select an image smaller than 2MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!newPhotoPreview) return;
    setIsSaving(true);
    try {
      const result = await updateUserProfilePhoto(role, username, department, newPhotoPreview);
      if (result.success) {
        toast({ title: 'Success', description: 'Profile photo updated successfully.' });
        setNewPhotoPreview(null);
        router.refresh(); 
      } else {
        toast({ variant: 'destructive', title: 'Error', description: result.message });
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    setIsRemoving(true);
    try {
        const result = await updateUserProfilePhoto(role, username, department, '');
        if (result.success) {
            toast({ title: 'Success', description: 'Profile photo removed.' });
            setNewPhotoPreview(null); // Clear preview if any
            router.refresh();
        } else {
            toast({ variant: 'destructive', title: 'Error', description: result.message });
        }
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
    } finally {
        setIsRemoving(false);
    }
  }
  
  const handleCancel = () => {
      setNewPhotoPreview(null);
  };

  const photoToDisplay = newPhotoPreview || currentPhotoUrl;

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/png, image/jpeg, image/gif"
        className="hidden"
      />
      <div className="relative group">
        <Avatar className="h-32 w-32 border-4 border-background shadow-md">
          <AvatarImage src={photoToDisplay} alt={name} />
          <AvatarFallback className="text-3xl font-semibold">{getInitials(name)}</AvatarFallback>
        </Avatar>
        <button
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "absolute inset-0 flex items-center justify-center bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
            newPhotoPreview && "opacity-100"
          )}
          aria-label="Change profile photo"
        >
          <Camera className="h-8 w-8" />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {newPhotoPreview && (
            <>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save Photo
                </Button>
                <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                    Cancel
                </Button>
            </>
        )}

        {currentPhotoUrl && !newPhotoPreview && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={isRemoving}>
                    <Trash2 className="mr-2 h-4 w-4"/>
                    Remove Photo
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                    This will remove your profile photo. You can upload a new one later.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRemove} disabled={isRemoving}>
                    {isRemoving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirm
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
           </AlertDialog>
        )}
      </div>
    </div>
  );
}
