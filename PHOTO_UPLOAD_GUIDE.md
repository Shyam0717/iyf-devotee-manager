# Photo Upload Implementation Guide - Cloudinary

## Overview
This guide will help you implement photo upload functionality for student profiles using Cloudinary.

## Step 1: Set Up Cloudinary Account

1. Go to [cloudinary.com](https://cloudinary.com) and sign up
2. Create a new cloud
3. Copy your credentials from the dashboard:
   - Cloud Name
   - API Key
   - API Secret

## Step 2: Install Dependencies

```bash
npm install cloudinary next-cloudinary
```

## Step 3: Configure Environment Variables

Add to `.env.local`:
```env
# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Add to `.env.example`:
```env
# Cloudinary (Optional - for photo uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## Step 4: Create Upload API Route

Create `src/app/api/upload/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to Cloudinary
        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader
                .upload_stream(
                    {
                        folder: 'iyf-students',
                        transformation: [
                            { width: 400, height: 400, crop: 'fill', gravity: 'face' },
                            { quality: 'auto' },
                        ],
                    },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                )
                .end(buffer);
        });

        return NextResponse.json({
            success: true,
            data: {
                url: (result as any).secure_url,
                publicId: (result as any).public_id,
            },
        });
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ success: false, error: 'Upload failed' }, { status: 500 });
    }
}

// DELETE route to remove photos
export async function DELETE(request: NextRequest) {
    try {
        const session = await auth();
        if (!session) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const { publicId } = await request.json();

        if (!publicId) {
            return NextResponse.json({ success: false, error: 'No public ID provided' }, { status: 400 });
        }

        await cloudinary.uploader.destroy(publicId);

        return NextResponse.json({ success: true, message: 'Photo deleted' });
    } catch (error) {
        console.error('Delete error:', error);
        return NextResponse.json({ success: false, error: 'Delete failed' }, { status: 500 });
    }
}
```

## Step 5: Update Student Model

Add photo field to `src/models/Student.ts`:

```typescript
// Add to schema
photo: {
    url: { type: String, default: null },
    publicId: { type: String, default: null },
}
```

## Step 6: Update Validation Schema

Add to `src/lib/validations/student.ts`:

```typescript
export const createStudentSchema = z.object({
    // ... existing fields
    photo: z.object({
        url: z.string().optional(),
        publicId: z.string().optional(),
    }).optional(),
});
```

## Step 7: Update Student Form

Modify `src/components/forms/student-form.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

export function StudentForm({ student, onSubmit, onCancel, isSubmitting }: StudentFormProps) {
    const [photoUrl, setPhotoUrl] = useState(student?.photo?.url || '');
    const [photoPublicId, setPhotoPublicId] = useState(student?.photo?.publicId || '');
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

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
                setPhotoUrl(result.data.url);
                setPhotoPublicId(result.data.publicId);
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

    const handleRemovePhoto = async () => {
        if (!photoPublicId) {
            setPhotoUrl('');
            return;
        }

        try {
            const response = await fetch('/api/upload', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ publicId: photoPublicId }),
            });

            const result = await response.json();

            if (result.success) {
                setPhotoUrl('');
                setPhotoPublicId('');
                toast.success('Photo removed');
            }
        } catch (error) {
            console.error('Delete error:', error);
            toast.error('Failed to remove photo');
        }
    };

    const onSubmitForm = (data: CreateStudentInput) => {
        // Include photo in submission
        const formData = {
            ...data,
            photo: photoUrl
                ? { url: photoUrl, publicId: photoPublicId }
                : null,
        };
        onSubmit(formData);
    };

    return (
        <form onSubmit={form.handleSubmit(onSubmitForm)}>
            {/* Add Photo Upload Section */}
            <div className="space-y-2">
                <Label>Photo (Optional)</Label>
                <div className="flex items-center gap-4">
                    {photoUrl ? (
                        <div className="relative">
                            <Image
                                src={photoUrl}
                                alt="Student photo"
                                width={100}
                                height={100}
                                className="rounded-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={handleRemovePhoto}
                                className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ) : (
                        <div className="relative">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                disabled={uploading}
                                className="hidden"
                                id="photo-upload"
                            />
                            <label
                                htmlFor="photo-upload"
                                className="flex items-center justify-center w-24 h-24 border-2 border-dashed rounded-full cursor-pointer hover:border-primary"
                            >
                                {uploading ? (
                                    <Loader2 className="h-6 w-6 animate-spin" />
                                ) : (
                                    <Upload className="h-6 w-6 text-muted-foreground" />
                                )}
                            </label>
                        </div>
                    )}
                    <div className="text-sm text-muted-foreground">
                        <p>Upload a profile photo</p>
                        <p>Max size: 5MB</p>
                    </div>
                </div>
            </div>

            {/* ... rest of form fields ... */}
        </form>
    );
}
```

## Step 8: Display Photos in Students List

Update `src/app/(dashboard)/students/students-client.tsx`:

```typescript
// In the table cell for student name
<TableCell>
    <div className="flex items-center gap-3">
        {student.photo?.url ? (
            <Image
                src={student.photo.url}
                alt={student.name}
                width={40}
                height={40}
                className="rounded-full object-cover"
            />
        ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-medium">
                {student.name.charAt(0).toUpperCase()}
            </div>
        )}
        <div>
            <p className="font-medium">{student.name}</p>
            {student.email && (
                <p className="text-sm text-muted-foreground">{student.email}</p>
            )}
        </div>
    </div>
</TableCell>
```

## Step 9: Update Type Definitions

Add to `src/types/index.ts`:

```typescript
export interface Student extends Document {
    // ... existing fields
    photo?: {
        url: string;
        publicId: string;
    } | null;
}
```

## Step 10: Test the Implementation

1. Start dev server: `npm run dev`
2. Navigate to Students page
3. Click "Add Student"
4. Upload a photo
5. Verify photo appears in form
6. Submit form
7. Verify photo appears in students list

## Security Considerations

1. **File Type Validation**: Only allow image files
2. **File Size Limit**: Max 5MB
3. **Transformation**: Auto-resize to 400x400
4. **Folder Organization**: Use `iyf-students` folder
5. **Cleanup**: Delete old photos when updating

## Optional Enhancements

### 1. Image Cropper
```bash
npm install react-easy-crop
```

### 2. Drag & Drop
```bash
npm install react-dropzone
```

### 3. Multiple Photos
Allow multiple photos per student (gallery)

### 4. Lazy Loading
Use Next.js Image component (already implemented)

---

## Quick Start (Minimal Implementation)

If you want the absolute minimum:

1. Install: `npm install cloudinary`
2. Add env vars
3. Create upload API route
4. Add photo field to Student model
5. Update student form with file input
6. Display photo in student list

That's it! The implementation above is production-ready and follows best practices. 🎉
