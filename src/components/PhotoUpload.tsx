import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Camera, X, Upload, Sparkles, Loader2, AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface AnalyzedItem {
  category: string;
  material: string;
  estimatedWeight: number;
  confidence: 'high' | 'medium' | 'low';
  description: string;
  ratePerKg: number;
  estimatedPrice: number;
}

export interface PhotoAnalysis {
  items: AnalyzedItem[];
  totalEstimate: number;
  overallDescription: string;
  tips: string;
  analyzedAt: string;
}

interface PhotoData {
  url: string;
  analysis?: PhotoAnalysis;
  analyzing?: boolean;
  error?: string;
  itemsAdded?: boolean;
}

interface PhotoUploadProps {
  photos: string[];
  onPhotosChange: (urls: string[]) => void;
  onAnalysisComplete?: (analysis: PhotoAnalysis) => void;
  onAddItemsToBooking?: (items: AnalyzedItem[]) => void;
  maxPhotos?: number;
}

export default function PhotoUpload({ photos, onPhotosChange, onAnalysisComplete, onAddItemsToBooking, maxPhotos = 5 }: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [photoData, setPhotoData] = useState<Record<string, PhotoData>>({});
  const sessionIdRef = useRef<string>(crypto.randomUUID());

  const analyzePhoto = async (url: string) => {
    setPhotoData(prev => ({
      ...prev,
      [url]: { url, analyzing: true }
    }));

    try {
      const { data, error } = await supabase.functions.invoke('analyze-scrap-photo', {
        body: { imageUrl: url }
      });

      if (error) {
        console.error('Analysis error:', error);
        setPhotoData(prev => ({
          ...prev,
          [url]: { url, error: 'Failed to analyze image' }
        }));
        return;
      }

      if (data.error) {
        setPhotoData(prev => ({
          ...prev,
          [url]: { url, error: data.error }
        }));
        return;
      }

      setPhotoData(prev => ({
        ...prev,
        [url]: { url, analysis: data }
      }));

      if (onAnalysisComplete && data) {
        onAnalysisComplete(data);
      }

      toast({
        title: 'AI Analysis Complete',
        description: `Found ${data.items?.length || 0} scrap items with estimated value of ₹${data.totalEstimate || 0}`,
      });
    } catch (error) {
      console.error('Error analyzing photo:', error);
      setPhotoData(prev => ({
        ...prev,
        [url]: { url, error: 'Analysis failed' }
      }));
    }
  };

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
        const newPhotos = [...photos, ...data.urls];
        onPhotosChange(newPhotos);
        toast({
          title: 'Photos Uploaded',
          description: `Successfully uploaded ${data.urls.length} photo(s). Analyzing...`,
        });

        // Analyze each new photo with AI
        for (const url of data.urls) {
          analyzePhoto(url);
        }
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
    const urlToRemove = photos[index];
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
    
    // Clean up photo data
    setPhotoData(prev => {
      const updated = { ...prev };
      delete updated[urlToRemove];
      return updated;
    });
  };

  const getConfidenceBadgeVariant = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const totalAIEstimate = Object.values(photoData).reduce((sum, pd) => {
    return sum + (pd.analysis?.totalEstimate || 0);
  }, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" />
          AI-Powered Scrap Analysis {photos.length > 0 && `(${photos.length}/${maxPhotos})`}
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
        <div className="space-y-4">
          {/* AI Estimate Summary */}
          {totalAIEstimate > 0 && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <span className="font-medium">AI Estimated Total</span>
                  </div>
                  <Badge variant="default" className="text-lg px-4 py-1">
                    ₹{totalAIEstimate.toLocaleString()}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  *Estimates based on AI image analysis. Actual values may vary upon inspection.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Photo Grid with Analysis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {photos.map((url, index) => {
              const data = photoData[url];
              return (
                <Card key={index} className="relative overflow-hidden">
                  <CardContent className="p-3">
                    <div className="relative">
                      <img
                        src={url}
                        alt={`Scrap item ${index + 1}`}
                        className="w-full h-40 object-cover rounded"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 w-7 h-7"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      
                      {/* Analysis Status Overlay */}
                      {data?.analyzing && (
                        <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded">
                          <div className="text-center">
                            <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                            <p className="text-sm mt-2">Analyzing with AI...</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Analysis Results */}
                    {data?.analysis && (
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <CheckCircle2 className="w-4 h-4" />
                            <span className="font-medium">Analysis Complete</span>
                          </div>
                          {data.analysis.items.length > 0 && onAddItemsToBooking && !data.itemsAdded && (
                            <Button
                              type="button"
                              variant="default"
                              size="sm"
                              onClick={() => {
                                onAddItemsToBooking(data.analysis!.items);
                                setPhotoData(prev => ({
                                  ...prev,
                                  [url]: { ...prev[url], itemsAdded: true }
                                }));
                                toast({
                                  title: 'Items Added',
                                  description: `Added ${data.analysis!.items.length} item(s) to your booking`,
                                });
                              }}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              Add to Booking
                            </Button>
                          )}
                          {data.itemsAdded && (
                            <Badge variant="secondary" className="text-xs">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Added
                            </Badge>
                          )}
                        </div>
                        
                        {data.analysis.items.length > 0 ? (
                          <div className="space-y-2">
                            {data.analysis.items.map((item, idx) => (
                              <div key={idx} className="bg-accent/50 rounded p-2 text-sm">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium">{item.material}</span>
                                  <Badge variant={getConfidenceBadgeVariant(item.confidence)} className="text-xs">
                                    {item.confidence}
                                  </Badge>
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {item.description}
                                </div>
                                <div className="flex justify-between mt-1 text-xs">
                                  <span>~{item.estimatedWeight} kg @ ₹{item.ratePerKg}/kg</span>
                                  <span className="font-semibold text-primary">₹{item.estimatedPrice}</span>
                                </div>
                              </div>
                            ))}
                            <div className="text-right font-semibold text-primary">
                              Photo Total: ₹{data.analysis.totalEstimate}
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">{data.analysis.overallDescription}</p>
                        )}

                        {data.analysis.tips && (
                          <p className="text-xs text-muted-foreground italic">
                            💡 {data.analysis.tips}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Error State */}
                    {data?.error && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-destructive">
                        <AlertCircle className="w-4 h-4" />
                        <span>{data.error}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => analyzePhoto(url)}
                        >
                          Retry
                        </Button>
                      </div>
                    )}

                    {/* No analysis yet and not analyzing */}
                    {!data && (
                      <div className="mt-3">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => analyzePhoto(url)}
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Analyze with AI
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {photos.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="flex flex-col items-center justify-center py-8 px-4">
            <div className="relative">
              <Upload className="w-12 h-12 text-muted-foreground mb-3" />
              <Sparkles className="w-5 h-5 text-primary absolute -top-1 -right-1" />
            </div>
            <p className="text-sm font-medium text-center mb-1">
              Upload photos for AI price estimation
            </p>
            <p className="text-xs text-muted-foreground text-center mb-4">
              Our AI will analyze your scrap and estimate its value
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById('photo-upload')?.click()}
              disabled={uploading}
            >
              <Camera className="w-4 h-4 mr-2" />
              {uploading ? 'Uploading...' : 'Choose Photos'}
            </Button>
            <p className="text-xs text-muted-foreground text-center mt-3">
              Supported: JPG, PNG (Max 5MB each, up to {maxPhotos} photos)
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
