# Quick Setup: Enable Photo Uploads

## 1. Get Cloudinary Credentials

1. Go to [cloudinary.com](https://cloudinary.com) and sign up (free tier available)
2. After login, go to your Dashboard
3. Copy these three values:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

## 2. Add to Environment Variables

Add these to your `.env.local` file:

```env
# Cloudinary (for photo uploads)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

## 3. Restart Dev Server

```bash
# Stop the current server (Ctrl+C)
npm run dev
```

## 4. Test Photo Upload

1. Navigate to **Students** page
2. Click **Add Student**
3. You'll see two photo upload options:
   - **Take Photo** - Opens camera to capture
   - **Upload Photo** - Select from storage
4. Upload a photo (max 5MB)
5. Complete the form and submit
6. Photo will appear in the students list!

## Features

✅ **Camera Capture** - Take photos directly in browser  
✅ **File Upload** - Upload from device storage  
✅ **Auto Resize** - Images optimized to 400x400  
✅ **Cloud Storage** - Stored securely on Cloudinary  
✅ **Delete Support** - Remove photos when needed  

## Troubleshooting

**Camera not working?**
- Check browser permissions
- HTTPS required for camera (works on localhost)

**Upload failing?**
- Verify Cloudinary credentials
- Check file size (max 5MB)
- Ensure image format (jpg, png, etc.)

**Photo not displaying?**
- Check browser console for errors
- Verify `NEXT_PUBLIC_` prefix on cloud name

---

That's it! Photo uploads are now enabled. 📸
