# Deploy InsightX Frontend to Vercel - Complete Guide

## 🎯 Overview

Your backend is now live at: **https://insightx-api-3ln9.onrender.com**

Now let's deploy the frontend to Vercel and connect it to your backend!

## ✅ What's Already Done

- ✅ Backend deployed to Render
- ✅ Production environment file created (`.env.production`)
- ✅ API endpoint configured to use Render backend

## 📋 Prerequisites

- Vercel account (free tier available)
- Your code pushed to GitHub
- Backend URL: `https://insightx-api-3ln9.onrender.com`

## 🚀 Step-by-Step Deployment to Vercel

### Step 1: Push Latest Changes to GitHub

```bash
cd c:\Users\tumma\OneDrive\Documents\insightx
git add .
git commit -m "Add production environment configuration"
git push origin main
```

### Step 2: Sign Up / Log In to Vercel

1. Go to **https://vercel.com**
2. Click **"Sign Up"** or **"Log In"**
3. Sign in with your **GitHub account** (recommended)

### Step 3: Import Your Project

1. Click **"Add New..."** → **"Project"**
2. You'll see a list of your GitHub repositories
3. Find **"insightx"** repository
4. Click **"Import"**

### Step 4: Configure Project Settings

#### Framework Preset
- **Framework Preset**: `Create React App`
- Vercel will auto-detect this

#### Root Directory
- **Root Directory**: `client`
- Click **"Edit"** next to Root Directory
- Type: `client`
- Click **"Continue"**

#### Build Settings (Auto-detected)
- **Build Command**: `npm run build` ✅
- **Output Directory**: `build` ✅
- **Install Command**: `npm install` ✅

### Step 5: Add Environment Variables

Click **"Environment Variables"** section and add:

| Name | Value |
|------|-------|
| `REACT_APP_API_URL` | `https://insightx-api-3ln9.onrender.com` |
| `NODE_ENV` | `production` |

**How to add:**
1. Type variable name in "NAME" field
2. Type value in "VALUE" field
3. Click **"Add"**
4. Repeat for each variable

### Step 6: Deploy

1. Review all settings
2. Click **"Deploy"** button
3. Wait for deployment (usually 1-3 minutes)

You'll see:
- ⏳ Building...
- ⏳ Deploying...
- ✅ Deployment Complete!

### Step 7: Get Your Frontend URL

After deployment, you'll get a URL like:
```
https://insightx-abc123.vercel.app
```

## 🔧 Update Backend CORS Settings

After getting your Vercel URL, update the backend to allow requests from your frontend:

1. Go to **Render dashboard**
2. Click on **insightx-api** service
3. Go to **"Environment"** tab
4. Find `CORS_ORIGIN` variable
5. Update value to:
   ```
   https://your-app.vercel.app,http://localhost:3000
   ```
   (Replace `your-app.vercel.app` with your actual Vercel URL)
6. Click **"Save Changes"**
7. Service will automatically redeploy

## ✅ Test Your Deployment

### Test Frontend
Visit your Vercel URL:
```
https://your-app.vercel.app
```

You should see the InsightX login page!

### Test Backend Connection
1. Try to login (use any email/password - it's mock auth for now)
2. Navigate to dashboard
3. Try uploading a document
4. Check if it connects to the backend

## 🐛 Troubleshooting

### Build Fails on Vercel

**Issue**: TypeScript or ESLint errors

**Solution**: 
1. Check the build logs in Vercel
2. Fix any errors locally first
3. Test with `npm run build` locally
4. Push fixes and redeploy

### CORS Errors

**Issue**: "Access to fetch blocked by CORS policy"

**Solution**:
1. Make sure you updated `CORS_ORIGIN` in Render
2. Include your exact Vercel URL
3. Wait for Render to redeploy (30-60 seconds)

### API Connection Fails

**Issue**: Frontend can't connect to backend

**Solution**:
1. Check `REACT_APP_API_URL` in Vercel environment variables
2. Make sure backend URL is correct: `https://insightx-api-3ln9.onrender.com`
3. Test backend health: `https://insightx-api-3ln9.onrender.com/api/health`

### Free Tier Backend Spin-Down

**Issue**: First request takes 30-60 seconds

**Solution**:
- This is normal for Render's free tier
- Backend spins down after 15 minutes of inactivity
- Upgrade to Starter plan ($7/month) for always-on service

## 📝 Your Deployment URLs

Save these for reference:

**Backend (Render)**: `https://insightx-api-3ln9.onrender.com`  
**Frontend (Vercel)**: `https://your-app.vercel.app` (you'll get this after deployment)

## 🎉 Next Steps

After successful deployment:

1. ✅ Test all features in production
2. ✅ Share the URL with your team
3. ✅ Configure custom domain (optional)
4. ✅ Set up monitoring and analytics (optional)

## 🔒 Security Checklist

Before going live:
- [ ] Update CORS to only allow your Vercel domain
- [ ] Generate new JWT_SECRET for production
- [ ] Enable MongoDB Atlas IP whitelist (specific IPs only)
- [ ] Review and update rate limiting settings
- [ ] Enable HTTPS only (Vercel does this automatically)

---

**Ready to deploy!** Follow the steps above and your full-stack application will be live! 🚀
