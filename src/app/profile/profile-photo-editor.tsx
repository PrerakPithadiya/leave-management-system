
'use client';

import { useState, useRef } from 'react';
import { Camera, Loader2, Trash2, RotateCcw, ZoomIn, ZoomOut, Pencil } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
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
import { ScrollArea } from '@/components/ui/scroll-area';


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
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
        throw new Error('No 2d context');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(crop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(crop.height * scaleY * pixelRatio);
    
    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';
    
    const cropX = crop.x * scaleX;
    const cropY = crop.y * scaleY;
    
    const centerX = image.naturalWidth / 2;
    const centerY = image.naturalHeight / 2;
    
    ctx.save();
    
    ctx.translate(-cropX, -cropY);
    ctx.translate(centerX, centerY);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-centerX, -centerY);
    
    ctx.drawImage(
        image,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight,
        0,
        0,
        image.naturalWidth,
        image.naturalHeight
    );

    ctx.restore();
    
    const data = ctx.getImageData(cropX, cropY, crop.width * scaleX, crop.height * scaleY);
    
    canvas.width = crop.width * scaleX;
    canvas.height = crop.height * scaleY;
    
    ctx.putImageData(data, 0, 0);

    return Promise.resolve(canvas.toDataURL('image/png'));
}


export function ProfilePhotoEditor({ role, username, department, currentPhotoUrl, name, onPhotoUpdated, onPhotoRemoved }: ProfilePhotoEditorProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [sourceImg, setSourceImg] = useState<string | null>(null);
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
     // Reset file input to allow re-selection of the same file
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
        setIsSaving(true);
        const croppedDataUrl = await getCroppedImg(imgRef.current, crop, scale, rotate);
        onPhotoUpdated(croppedDataUrl);
        setIsCropModalOpen(false);
        setSourceImg(null);
      } catch (error) {
        console.error("Cropping failed:", error);
        toast({
          variant: "destructive",
          title: "Cropping Failed",
          description: "Could not process the image. Please try another one."
        });
      } finally {
        setIsSaving(false);
      }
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
            <AvatarFallback className="text-3xl font-semibold">
                {photoToDisplay ? getInitials(name) : null}
            </AvatarFallback>
          </Avatar>
          <button
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
              !photoToDisplay && "opacity-100 bg-transparent" // Always show camera if no photo
            )}
            aria-label="Change profile photo"
          >
            <Camera className="h-8 w-8 text-white" />
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
           {photoToDisplay ? (
            <>
                <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    <Pencil className="mr-2 h-4 w-4"/>
                    Change Photo
                </Button>
                <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={isRemoving} onClick={(e) => e.stopPropagation()}>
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
            </>
           ) : (
             <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Camera className="mr-2 h-4 w-4"/>
                Upload Photo
            </Button>
           )}
        </div>
      </div>

      <Dialog open={isCropModalOpen} onOpenChange={setIsCropModalOpen}>
        <DialogContent className="max-w-md">
            <DialogHeader>
                <DialogTitle>Crop & Adjust Photo</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[70vh] p-4 border rounded-md">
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
                            className="max-w-full"
                        />
                        </ReactCrop>
                        <div className="w-full space-y-4 mt-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Zoom</label>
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
                            </div>
                           <div className="space-y-2">
                                <label className="text-sm font-medium">Rotate</label>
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
                    </div>
                    )}
                </div>
            </ScrollArea>
            <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsCropModalOpen(false)} disabled={isSaving}>Cancel</Button>
                <Button onClick={handleCropConfirm} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Crop and Save
                </Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
