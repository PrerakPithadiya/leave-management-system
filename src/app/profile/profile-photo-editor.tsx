
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Loader2, Trash2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { getInitials } from '@/lib/utils';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';


interface ProfilePhotoEditorProps {
  role: 'faculty' | 'hod' | 'principal' | 'student';
  username: string;
  department?: Department;
  currentPhotoUrl?: string;
  name: string;
  onPhotoUpdated: (newUrl: string) => void;
  onPhotoRemoved: () => Promise<boolean>;
}

// Utility to get cropped image data
function getCroppedImg(
    image: HTMLImageElement,
    crop: Crop,
    scale = 1,
    rotate = 0
): Promise<string> {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
            reject(new Error('No 2d context'));
            return;
        }

        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;
        
        const cropX = crop.x * scaleX;
        const cropY = crop.y * scaleY;
        
        const cropWidth = crop.width * scaleX;
        const cropHeight = crop.height * scaleY;

        // Set canvas to the actual crop size.
        canvas.width = cropWidth;
        canvas.height = cropHeight;

        ctx.save();
        
        // Translate and rotate the context to draw the rotated image.
        ctx.translate(cropWidth / 2, cropHeight / 2);
        ctx.rotate((rotate * Math.PI) / 180);
        ctx.scale(scale, scale);
        ctx.translate(-cropWidth / 2, -cropHeight / 2);
        
        // Draw the image with the crop parameters.
        ctx.drawImage(
            image,
            cropX,
            cropY,
            cropWidth,
            cropHeight,
            0,
            0,
            cropWidth,
            cropHeight
        );

        ctx.restore();
        
        // Resolve the promise with the data URL
        resolve(canvas.toDataURL('image/png'));
    });
}


export function ProfilePhotoEditor({ role, username, department, currentPhotoUrl, name, onPhotoUpdated, onPhotoRemoved }: ProfilePhotoEditorProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [sourceImg, setSourceImg] = useState<string | null>(null);
  const [croppedImg, setCroppedImg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [crop, setCrop] = useState<Crop>();
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          variant: 'destructive',
          title: 'File Too Large',
          description: 'Please select an image smaller than 5MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImg(reader.result as string);
        setScale(1);
        setRotate(0);
        setIsCropModalOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1, // aspect ratio 1:1
        width,
        height
      ),
      width,
      height
    );
    setCrop(initialCrop);
  }

  const handleCropConfirm = async () => {
    if (imgRef.current && crop) {
      try {
        const croppedDataUrl = await getCroppedImg(imgRef.current, crop, scale, rotate);
        setCroppedImg(croppedDataUrl);
        setIsCropModalOpen(false);
        setSourceImg(null);
      } catch (error) {
        console.error("Cropping failed:", error);
        toast({
          variant: "destructive",
          title: "Cropping Failed",
          description: "Could not process the image. Please try another one."
        });
      }
    }
  };

  const handleSave = async () => {
    if (!croppedImg) return;
    setIsSaving(true);
    try {
      const result = await updateUserProfilePhoto(role, username, department, croppedImg);
      if (result.success) {
        toast({ title: 'Success', description: 'Profile photo updated successfully.' });
        onPhotoUpdated(croppedImg);
        setCroppedImg(null);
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
    const success = await onPhotoRemoved();
    if (success) {
        setCroppedImg(null);
    }
    setIsRemoving(false);
  }
  
  const handleCancel = () => {
      setCroppedImg(null);
  };

  const photoToDisplay = croppedImg || (currentPhotoUrl ? currentPhotoUrl : undefined);

  return (
    <>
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
              "absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
              croppedImg && "opacity-100"
            )}
            aria-label="Change profile photo"
          >
            <Camera className="h-8 w-8 text-white" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {croppedImg && (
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

          {currentPhotoUrl && !croppedImg && (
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

      <Dialog open={isCropModalOpen} onOpenChange={setIsCropModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crop Your Photo</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {sourceImg && (
              <div className="flex flex-col items-center">
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  circularCrop
                  aspect={1}
                >
                  <img
                    ref={imgRef}
                    src={sourceImg}
                    alt="Source"
                    style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}
                    onLoad={onImageLoad}
                  />
                </ReactCrop>
                <div className="w-full space-y-4 mt-4">
                    <div className="flex items-center gap-2">
                        <ZoomOut />
                        <Slider
                            value={[scale]}
                            min={0.5}
                            max={2}
                            step={0.01}
                            onValueChange={(val) => setScale(val[0])}
                        />
                        <ZoomIn />
                    </div>
                    <div className="flex items-center gap-2">
                        <RotateCcw className="opacity-50"/>
                        <Slider
                            value={[rotate]}
                            min={-180}
                            max={180}
                            step={1}
                            onValueChange={(val) => setRotate(val[0])}
                        />
                        <RotateCcw />
                    </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setIsCropModalOpen(false)}>Cancel</Button>
            <Button onClick={handleCropConfirm}>Crop and Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
