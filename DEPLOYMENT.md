# Deployment Guide - GitHub & Vercel

## 🚀 Complete Deployment Walkthrough

This guide will help you deploy your IYF Devotee Manager to production for **FREE** using:
- **GitHub** - Code hosting
- **Vercel** - Frontend/Backend hosting (free tier)
- **MongoDB Atlas** - Database hosting (free tier)

---

## Part 1: Push to GitHub

### Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and login
2. Click the **+** icon → **New repository**
3. Fill in:
   - **Repository name**: `iyf-devotee-manager`
   - **Description**: "IYF Devotee Management System"
   - **Visibility**: Private (recommended) or Public
   - **DO NOT** initialize with README (we already have one)
4. Click **Create repository**

### Step 2: Initialize Git (if not already done)

```bash
cd /Users/shyam/Documents/personal/iyf-devotee-manager

# Initialize git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit - IYF Devotee Manager v1.0"
```

### Step 3: Push to GitHub

```bash
# Add your GitHub repository as remote
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/iyf-devotee-manager.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**Enter your GitHub credentials when prompted.**

✅ Your code is now on GitHub!

---

## Part 2: Set Up MongoDB Atlas (Free Database)

### Step 1: Create MongoDB Atlas Account

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Try Free** and sign up
3. Choose **FREE** tier (M0 Sandbox)

### Step 2: Create Cluster

1. After signup, click **Build a Database**
2. Choose **FREE** (M0) tier
3. Select a cloud provider and region (choose closest to you)
4. Cluster Name: `iyf-cluster` (or any name)
5. Click **Create**

### Step 3: Create Database User

1. In the **Security** section, click **Database Access**
2. Click **Add New Database User**
3. Choose **Password** authentication
4. Username: `iyf-admin` (or any name)
5. Password: Generate a strong password (save it!)
6. Database User Privileges: **Read and write to any database**
7. Click **Add User**

### Step 4: Whitelist IP Addresses

1. Go to **Network Access** (in Security section)
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (for development)
   - This adds `0.0.0.0/0`
4. Click **Confirm**

> **Note**: For production, you should whitelist only Vercel's IPs

### Step 5: Get Connection String

1. Go to **Database** → **Connect**
2. Choose **Connect your application**
3. Driver: **Node.js**, Version: **5.5 or later**
4. Copy the connection string:
   ```
   mongodb+srv://iyf-admin:<password>@iyf-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **Replace `<password>`** with your actual password
6. **Add database name** before the `?`:
   ```
   mongodb+srv://iyf-admin:YOUR_PASSWORD@iyf-cluster.xxxxx.mongodb.net/iyf-devotee-db?retryWrites=true&w=majority
   ```

✅ Save this connection string - you'll need it for Vercel!

---

## Part 3: Deploy to Vercel (Free Hosting)

### Step 1: Create Vercel Account

1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up**
3. Choose **Continue with GitHub**
4. Authorize Vercel to access your GitHub

### Step 2: Import Project

1. From Vercel dashboard, click **Add New** → **Project**
2. Find `iyf-devotee-manager` in the list
3. Click **Import**

### Step 3: Configure Project

**Framework Preset**: Next.js (auto-detected)

**Root Directory**: `./` (leave as is)

**Build Command**: `npm run build` (auto-filled)

**Output Directory**: `.next` (auto-filled)

**Install Command**: `npm install` (auto-filled)

### Step 4: Add Environment Variables

Click **Environment Variables** and add these:

```env
# MongoDB
MONGODB_URI=mongodb+srv://iyf-admin:YOUR_PASSWORD@iyf-cluster.xxxxx.mongodb.net/iyf-devotee-db?retryWrites=true&w=majority

# NextAuth
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=https://your-app-name.vercel.app

# First Super Admin
ADMIN_NAME=Your Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password

# Cloudinary (Optional)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Important Notes:**
- Generate `NEXTAUTH_SECRET`: Run `openssl rand -base64 32` in terminal
- `NEXTAUTH_URL` will be your Vercel URL (you'll update this after first deploy)
- Add all variables for **Production** environment

### Step 5: Deploy!

1. Click **Deploy**
2. Wait 2-3 minutes for build to complete
3. You'll see "Congratulations!" when done

✅ Your app is now live!

---

## Part 4: Post-Deployment Setup

### Step 1: Update NEXTAUTH_URL

1. Copy your Vercel URL (e.g., `https://iyf-devotee-manager.vercel.app`)
2. Go to **Settings** → **Environment Variables**
3. Edit `NEXTAUTH_URL` to your actual Vercel URL
4. Click **Save**
5. Go to **Deployments** → Click **⋯** on latest → **Redeploy**

### Step 2: Seed the Database

**Option A: Using Vercel CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link project
vercel link

# Run seed script
vercel env pull .env.local
npx tsx scripts/seed.ts
```

**Option B: Manually via MongoDB Atlas**
1. Go to MongoDB Atlas → **Browse Collections**
2. Create database: `iyf-devotee-db`
3. Create collection: `users`
4. Insert document:
```json
{
  "name": "Your Name",
  "email": "admin@example.com",
  "password": "$2a$10$...", // Use bcrypt to hash your password
  "role": "super_admin",
  "isActive": true,
  "createdAt": new Date(),
  "updatedAt": new Date()
}
```

**Option C: Create via Login (Easiest)**
1. Visit your deployed app
2. If no users exist, create first super admin via signup
3. Then disable signup in code

### Step 3: Test Your Deployment

1. Visit your Vercel URL
2. Login with your admin credentials
3. Test all features:
   - Add a student
   - Mark attendance
   - Assign caretaker
   - Upload photo (if Cloudinary configured)
   - Export CSV

✅ Everything should work!

---

## Part 5: Custom Domain (Optional)

### Add Your Own Domain

1. In Vercel, go to **Settings** → **Domains**
2. Add your domain (e.g., `devotees.yourchurch.org`)
3. Follow DNS configuration instructions
4. Update `NEXTAUTH_URL` to your custom domain
5. Redeploy

---

## 🔒 Security Checklist

Before going live:

- [ ] Change all default passwords
- [ ] Use strong `NEXTAUTH_SECRET`
- [ ] Restrict MongoDB Network Access to Vercel IPs
- [ ] Enable MongoDB backup
- [ ] Set up monitoring (Vercel Analytics)
- [ ] Review all environment variables
- [ ] Test all features thoroughly
- [ ] Set up error tracking (Sentry - optional)

---

## 📊 Free Tier Limits

### Vercel Free Tier
- ✅ 100 GB bandwidth/month
- ✅ Unlimited deployments
- ✅ Automatic HTTPS
- ✅ Preview deployments for PRs
- ✅ Analytics (basic)

### MongoDB Atlas Free Tier (M0)
- ✅ 512 MB storage
- ✅ Shared RAM
- ✅ Good for ~1000 students
- ✅ Automatic backups (limited)

### Cloudinary Free Tier
- ✅ 25 GB storage
- ✅ 25 GB bandwidth/month
- ✅ ~25,000 images

**This is MORE than enough for most churches!**

---

## 🔄 Future Updates

### To Deploy Updates:

```bash
# Make your changes
git add .
git commit -m "Description of changes"
git push origin main
```

Vercel will **automatically deploy** when you push to GitHub! 🎉

---

## 🆘 Troubleshooting

### Build Fails on Vercel
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify environment variables are set

### Database Connection Error
- Check MongoDB Atlas IP whitelist
- Verify connection string is correct
- Ensure password doesn't have special characters (URL encode if needed)

### Login Not Working
- Verify `NEXTAUTH_URL` matches your domain
- Check `NEXTAUTH_SECRET` is set
- Clear browser cookies and try again

### Photos Not Uploading
- Verify all 3 Cloudinary env vars are set
- Check `NEXT_PUBLIC_` prefix on cloud name
- Restart deployment after adding env vars

---

## 📞 Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check MongoDB Atlas logs
3. Check browser console for errors
4. Review environment variables

---

## 🎉 You're Live!

Your IYF Devotee Manager is now:
- ✅ Hosted on Vercel (free)
- ✅ Database on MongoDB Atlas (free)
- ✅ Photos on Cloudinary (free)
- ✅ Automatic deployments
- ✅ HTTPS enabled
- ✅ Production ready!

**Total Cost: $0/month** 💰

Share your app URL with your team and start managing devotees! 🙏

---

## Quick Reference

**Your URLs:**
- App: `https://your-app.vercel.app`
- GitHub: `https://github.com/YOUR_USERNAME/iyf-devotee-manager`
- MongoDB: `https://cloud.mongodb.com`
- Vercel: `https://vercel.com/dashboard`

**Important Commands:**
```bash
# Deploy updates
git push origin main

# View logs
vercel logs

# Pull env vars locally
vercel env pull
```

Hare Krishna! 🙏
