
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Loader2, Trash2, Save, Palette, Baseline } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getInitials } from '@/lib/utils';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface ProfilePhotoEditorProps {
  currentPhotoUrl?: string;
  name: string;
  onPhotoUpdated: (newUrl: string) => Promise<boolean>;
  onPhotoRemoved: () => Promise<boolean>;
}

const colorPalette = [
  '#FFFFFF', '#FFCDD2', '#F8BBD0', '#E1BEE7', '#D1C4E9',
  '#C5CAE9', '#BBDEFB', '#B3E5FC', '#B2EBF2', '#B2DFDB',
  '#C8E6C9', '#DCEDC8', '#F0F4C3', '#FFF9C4', '#FFECB3'
];

export function ProfilePhotoEditor({ currentPhotoUrl, name, onPhotoUpdated, onPhotoRemoved }: ProfilePhotoEditorProps) {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const [bgColor, setBgColor] = useState(colorPalette[0]);
  const [fontWeight, setFontWeight] = useState(600);
  
  const initials = getInitials(name);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 128;
    canvas.width = size;
    canvas.height = size;

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    // Text
    ctx.font = `${fontWeight} ${size / 2}px Inter, sans-serif`;
    ctx.fillStyle = '#111827'; // Dark text for contrast
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, size / 2, size / 2);
  }, [bgColor, fontWeight, initials]);

  useEffect(() => {
    if (isEditorOpen) {
      drawCanvas();
    }
  }, [isEditorOpen, drawCanvas]);
  
  const handleSaveAvatar = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsSaving(true);
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const success = await onPhotoUpdated(dataUrl);
      if (success) {
        setIsEditorOpen(false);
        toast({ title: 'Success', description: 'Your new avatar has been saved.' });
      } else {
        toast({ variant: 'destructive', title: 'Save Failed', description: 'Could not save the new avatar.' });
      }
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'An unexpected error occurred.' });
    } finally {
        setIsSaving(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsRemoving(true);
    await onPhotoRemoved();
    setIsRemoving(false);
  }
  
  const photoToDisplay = currentPhotoUrl || undefined;

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <Avatar className="h-32 w-32 border-4 border-background shadow-md">
          <AvatarImage src={photoToDisplay} alt={name} />
          <AvatarFallback className="text-3xl font-semibold">
            {photoToDisplay ? getInitials(name) : null}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsEditorOpen(true)}>
                <Camera className="mr-2 h-4 w-4"/>
                Create/Edit Avatar
            </Button>
           {photoToDisplay && (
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
                    This will remove your profile photo. This action cannot be undone.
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

      <Dialog open={isEditorOpen} onOpenChange={setIsEditorOpen}>
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>Create Your Avatar</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <div className="flex justify-center">
                  <canvas ref={canvasRef} className="rounded-full border shadow-md" />
              </div>
              
              <div className="space-y-4">
                  <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                          <Palette className="w-4 h-4" />
                          Background Color
                      </label>
                      <div className="grid grid-cols-5 gap-2">
                          {colorPalette.map(color => (
                              <button
                                  key={color}
                                  onClick={() => setBgColor(color)}
                                  className={cn(
                                      'h-10 w-full rounded-md border-2 transition-all',
                                      bgColor === color ? 'border-primary ring-2 ring-primary ring-offset-2' : 'border-transparent'
                                  )}
                                  style={{ backgroundColor: color }}
                                  aria-label={`Set color to ${color}`}
                              />
                          ))}
                      </div>
                  </div>

                  <div className="space-y-2">
                      <label className="text-sm font-medium flex items-center gap-2">
                          <Baseline className="w-4 h-4" />
                          Letter Thickness
                      </label>
                      <Slider
                          value={[fontWeight]}
                          min={100}
                          max={900}
                          step={100}
                          onValueChange={(val) => setFontWeight(val[0])}
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Thin</span>
                          <span>Bold</span>
                      </div>
                  </div>
              </div>
            </div>
            <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsEditorOpen(false)} disabled={isSaving}>Cancel</Button>
                <Button onClick={handleSaveAvatar} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Avatar
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
