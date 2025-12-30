'use client';

import { useState, useRef } from 'react';
import { Upload, X, Loader2, Camera } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface PhotoUploadProps {
    photoUrl?: string;
    photoPublicId?: string;
    onPhotoChange: (url: string, publicId: string) => void;
    onPhotoRemove: () => void;
}

export function PhotoUpload({
    photoUrl,
    photoPublicId,
    onPhotoChange,
    onPhotoRemove,
}: PhotoUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        await uploadFile(file);
    };

    const uploadFile = async (file: File) => {
        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('File size must be less than 5MB');
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success) {
                onPhotoChange(result.data.url, result.data.publicId);
                toast.success('Photo uploaded!');
            } else {
                toast.error(result.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('Failed to upload photo');
        } finally {
            setUploading(false);
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: 640, height: 480 },
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setShowCamera(true);
            }
        } catch (error) {
            console.error('Camera error:', error);
            toast.error('Failed to access camera');
        }
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if (!context) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob(async (blob) => {
            if (!blob) return;

            const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
            stopCamera();
            await uploadFile(file);
        }, 'image/jpeg');
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        setShowCamera(false);
    };

    const handleRemovePhoto = async () => {
        if (photoPublicId) {
            try {
                await fetch('/api/upload', {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ publicId: photoPublicId }),
                });
            } catch (error) {
                console.error('Delete error:', error);
            }
        }
        onPhotoRemove();
        toast.success('Photo removed');
    };

    return (
        <div className="space-y-4">
            <Label>Photo (Optional)</Label>

            {showCamera ? (
                <div className="space-y-4">
                    <div className="relative">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            className="w-full rounded-lg border"
                        />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>
                    <div className="flex gap-2">
                        <Button type="button" onClick={capturePhoto} className="flex-1">
                            <Camera className="mr-2 h-4 w-4" />
                            Capture Photo
                        </Button>
                        <Button type="button" variant="outline" onClick={stopCamera}>
                            Cancel
                        </Button>
                    </div>
                </div>
            ) : photoUrl ? (
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Image
                            src={photoUrl}
                            alt="Student photo"
                            width={100}
                            height={100}
                            className="rounded-full object-cover border-2 border-border"
                        />
                        <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-lg"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                    <div className="text-sm text-muted-foreground">
                        <p className="font-medium">Photo uploaded</p>
                        <p>Click X to remove</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="flex gap-3">
                        {/* Camera Button */}
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={startCamera}
                            disabled={uploading}
                        >
                            <Camera className="mr-2 h-4 w-4" />
                            Take Photo
                        </Button>

                        {/* Upload Button */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            disabled={uploading}
                            className="hidden"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Uploading...
                                </>
                            ) : (
                                <>
                                    <Upload className="mr-2 h-4 w-4" />
                                    Upload Photo
                                </>
                            )}
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground text-center">
                        Take a photo or upload from storage (max 5MB)
                    </p>
                </div>
            )}
        </div>
    );
}
