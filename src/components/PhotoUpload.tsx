import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, X, Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface PhotoUploadProps {
  photos: string[];
  onPhotosChange: (urls: string[]) => void;
  maxPhotos?: number;
}

export default function PhotoUpload({ photos, onPhotosChange, maxPhotos = 5 }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const sessionIdRef = useRef<string>(crypto.randomUUID());

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    if (photos.length + files.length > maxPhotos) {
      toast({
        title: 'Too Many Photos',
        description: `You can upload maximum ${maxPhotos} photos`,
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);

    try {
      // Client-side validation for better UX (server validates too)
      const validFiles: File[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          toast({
            title: 'Invalid File',
            description: `${file.name} is not an image`,
            variant: 'destructive',
          });
          continue;
        }

        if (file.size > 5 * 1024 * 1024) {
          toast({
            title: 'File Too Large',
            description: `${file.name} is larger than 5MB`,
            variant: 'destructive',
          });
          continue;
        }

        validFiles.push(file);
      }

      if (validFiles.length === 0) {
        setUploading(false);
        event.target.value = '';
        return;
      }

      // Use edge function for server-side validated upload
      const formData = new FormData();
      validFiles.forEach(file => formData.append('files', file));

      const { data, error } = await supabase.functions.invoke('upload-scrap-photo', {
        body: formData,
        headers: {
          'x-session-id': sessionIdRef.current,
        },
      });

      if (error) {
        console.error('Upload error:', error);
        toast({
          title: 'Upload Failed',
          description: 'Failed to upload photos. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      if (data.urls && data.urls.length > 0) {
        onPhotosChange([...photos, ...data.urls]);
        toast({
          title: 'Photos Uploaded',
          description: `Successfully uploaded ${data.urls.length} photo(s)`,
        });
      }

      if (data.errors && data.errors.length > 0) {
        data.errors.forEach((err: string) => {
          toast({
            title: 'Upload Warning',
            description: err,
            variant: 'destructive',
          });
        });
      }
    } catch (error) {
      console.error('Error uploading photos:', error);
      toast({
        title: 'Upload Error',
        description: 'An error occurred while uploading photos',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">
          Scrap Item Photos {photos.length > 0 && `(${photos.length}/${maxPhotos})`}
        </label>
        {photos.length < maxPhotos && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => document.getElementById('photo-upload')?.click()}
          >
            <Camera className="w-4 h-4 mr-2" />
            {uploading ? 'Uploading...' : 'Add Photos'}
          </Button>
        )}
      </div>
      
      <input
        id="photo-upload"
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileSelect}
        disabled={uploading}
      />

      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {photos.map((url, index) => (
            <Card key={index} className="relative group overflow-hidden">
              <CardContent className="p-2">
                <img
                  src={url}
                  alt={`Scrap item ${index + 1}`}
                  className="w-full h-32 object-cover rounded"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-3 right-3 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removePhoto(index)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {photos.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8 px-4">
            <Upload className="w-12 h-12 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground text-center mb-2">
              Upload photos of your scrap items
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Supported: JPG, PNG (Max 5MB each, up to {maxPhotos} photos)
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
