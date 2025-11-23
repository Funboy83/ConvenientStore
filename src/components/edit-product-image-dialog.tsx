'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ImagePlus, Link as LinkIcon } from 'lucide-react';

interface EditProductImageDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  currentImageUrl?: string;
  onSave: (imageUrl: string) => void;
}

export function EditProductImageDialog({ 
  open, 
  onOpenChange, 
  productName, 
  currentImageUrl,
  onSave 
}: EditProductImageDialogProps) {
  const [imageUrl, setImageUrl] = useState(currentImageUrl || '');
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (open) {
      setImageUrl(currentImageUrl || '');
      setPreviewError(false);
    }
  }, [open, currentImageUrl]);

  const convertGsToHttps = (url: string): string => {
    if (!url || !url.trim()) return '';
    
    const trimmedUrl = url.trim();
    
    // If it's already a full HTTPS URL with firebasestorage.googleapis.com, return as is
    if (trimmedUrl.startsWith('https://firebasestorage.googleapis.com/')) {
      return trimmedUrl;
    }
    
    // If it's the new direct storage URL format (https://storage.googleapis.com)
    if (trimmedUrl.startsWith('https://storage.googleapis.com/')) {
      return trimmedUrl;
    }
    
    // Convert gs:// URL to HTTPS URL
    if (trimmedUrl.startsWith('gs://')) {
      const gsPattern = /^gs:\/\/([^\/]+)\/(.+)$/;
      const match = trimmedUrl.match(gsPattern);
      
      if (match) {
        const bucket = match[1];
        const filePath = match[2];
        // Encode each path segment separately to handle spaces and special chars
        const pathSegments = filePath.split('/').map(segment => encodeURIComponent(segment));
        const encodedPath = pathSegments.join('%2F');
        return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
      }
    }
    
    // If it looks like a partial path, try to fix it
    if (trimmedUrl.includes('ebasestorage.app/') || trimmedUrl.includes('firebasestorage.app/')) {
      const pathMatch = trimmedUrl.match(/(?:ebasestorage|firebasestorage)\.app\/(.+)$/);
      if (pathMatch) {
        const filePath = pathMatch[1];
        const bucket = 'studio-5302783866-e8cbe.firebasestorage.app';
        const pathSegments = filePath.split('/').map(segment => encodeURIComponent(segment));
        const encodedPath = pathSegments.join('%2F');
        return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
      }
    }
    
    // If it's just a filename or path, construct full URL with default bucket
    if (!trimmedUrl.includes('://') && !trimmedUrl.includes('firebasestorage')) {
      const bucket = 'studio-5302783866-e8cbe.firebasestorage.app';
      const pathSegments = trimmedUrl.split('/').map(segment => encodeURIComponent(segment));
      const encodedPath = pathSegments.join('%2F');
      return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
    }
    
    return trimmedUrl;
  };

  const handleSave = () => {
    const finalUrl = convertGsToHttps(imageUrl.trim());
    onSave(finalUrl);
    onOpenChange(false);
  };

  const handleRemoveImage = () => {
    onSave('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5" />
            Edit Product Image - {productName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Current Image Preview */}
          {(imageUrl || currentImageUrl) && !previewError ? (
            <div className="flex flex-col items-center gap-2">
              <Label>Current Image</Label>
              <img 
                src={convertGsToHttps(imageUrl || currentImageUrl || '')} 
                alt="Preview"
                className="w-48 h-48 object-cover rounded-lg border-2 border-gray-200"
                onError={() => setPreviewError(true)}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="w-48 h-48 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <ImagePlus className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm">No image</p>
                </div>
              </div>
            </div>
          )}

          {/* Image URL Input */}
          <div className="space-y-2">
            <Label htmlFor="imageUrl" className="flex items-center gap-2">
              <LinkIcon className="h-4 w-4" />
              Firebase Storage Image URL
            </Label>
            <Input
              id="imageUrl"
              type="text"
              placeholder="Enter filename or full URL..."
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setPreviewError(false);
              }}
              className="font-mono text-sm"
            />
            <div className="text-xs space-y-1">
              <p className="text-muted-foreground font-semibold">✅ RECOMMENDED: Use Firebase Download URL</p>
              <p className="text-blue-600">1. In Firebase Console, click your file</p>
              <p className="text-blue-600">2. Click the download icon or "Get Download URL"</p>
              <p className="text-blue-600">3. Paste the full URL (includes access token)</p>
              <p className="text-muted-foreground mt-2">Or enter:</p>
              <p className="text-muted-foreground">• Filename: <code className="bg-muted px-1 rounded">image.jpg</code></p>
              <p className="text-muted-foreground">• gs:// path: <code className="bg-muted px-1 rounded">gs://bucket/file.jpg</code></p>
            </div>
            {imageUrl && imageUrl.trim() && (
              <div className="text-xs bg-blue-50 text-blue-700 p-2 rounded border border-blue-200 break-all">
                <strong>Preview URL:</strong><br/>
                {convertGsToHttps(imageUrl).substring(0, 80)}...
              </div>
            )}
          </div>

          {previewError && (
            <div className="text-sm text-red-500 bg-red-50 p-2 rounded">
              ⚠️ Unable to load image. Please check the URL.
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          {currentImageUrl && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleRemoveImage}
            >
              Remove Image
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button 
            type="button" 
            onClick={handleSave}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Save Image
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
