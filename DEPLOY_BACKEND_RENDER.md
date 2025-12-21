# Deploy InsightX Backend to Render - Web Dashboard Guide

## 🎯 Overview

This guide will walk you through deploying the InsightX backend to Render.com using their web dashboard (no CLI needed).

## 📋 Prerequisites

Before you start, make sure you have:

- ✅ GitHub account with your InsightX repository
- ✅ Render.com account (free tier available)
- ✅ MongoDB Atlas connection string (you already have this)
- ✅ Your code pushed to GitHub

## 🚀 Step-by-Step Deployment

### Step 1: Push Your Code to GitHub

First, ensure your latest code is on GitHub:

```bash
cd c:\Users\tumma\OneDrive\Documents\insightx
git add .
git commit -m "Prepare backend for Render deployment"
git push origin main
```

> **Note**: If you haven't initialized git yet, run:
> ```bash
> git init
> git remote add origin https://github.com/mohith1976/INSIGHTX.git
> git add .
> git commit -m "Initial commit"
> git push -u origin main
> ```

### Step 2: Sign Up / Log In to Render

1. Go to **https://render.com**
2. Click **"Get Started"** or **"Sign In"**
3. Sign in with your GitHub account (recommended for easy deployment)

### Step 3: Create a New Web Service

1. Click **"New +"** button in the top right
2. Select **"Web Service"**
3. Connect your GitHub repository:
   - Click **"Connect account"** if not already connected
   - Find and select your **INSIGHTX** repository
   - Click **"Connect"**

### Step 4: Configure Your Web Service

Fill in the following settings:

#### Basic Settings
- **Name**: `insightx-backend` (or any name you prefer)
- **Region**: Choose closest to you (e.g., Oregon, Frankfurt)
- **Branch**: `main` (or your default branch)
- **Root Directory**: `server`

#### Build & Deploy Settings
- **Runtime**: `Node`
- **Build Command**: 
  ```bash
  npm install && pip install -r requirements.txt
  ```
- **Start Command**: 
  ```bash
  npm start
  ```

#### Instance Type
- **Free** (for testing) or **Starter** ($7/month for production)

### Step 5: Configure Environment Variables

Scroll down to **"Environment Variables"** section and add these:

Click **"Add Environment Variable"** for each:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3000` |
| `HOST` | `0.0.0.0` |
| `MONGODB_URI` | `mongodb+srv://sriharha:tumma143@cluster0.uqdelqa.mongodb.net/kochi_metro_ai?retryWrites=true&w=majority` |
| `JWT_SECRET` | Generate using: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `JWT_EXPIRES_IN` | `7d` |
| `CORS_ORIGIN` | `https://your-app.vercel.app,http://localhost:3000` (update after deploying frontend) |
| `AI_SERVICE_URL` | `http://localhost:5000` |
| `UPLOAD_PATH` | `./uploads` |
| `MAX_FILE_SIZE` | `16777216` |
| `RATE_LIMIT_WINDOW_MS` | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | `100` |

> **Important**: For `JWT_SECRET`, run this command in your terminal to generate a secure secret:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```
> Copy the output and paste it as the value.

### Step 6: Advanced Settings (Optional)

Scroll down to **"Advanced"** section:

- **Auto-Deploy**: `Yes` (recommended - deploys automatically on git push)
- **Health Check Path**: `/api/health`

### Step 7: Create Web Service

1. Review all settings
2. Click **"Create Web Service"** button at the bottom
3. Render will start building and deploying your app

### Step 8: Monitor Deployment

You'll see a build log showing:
- Installing Node.js dependencies
- Installing Python dependencies
- Starting the server

Wait for the deployment to complete (usually 2-5 minutes).

### Step 9: Verify Deployment

Once deployed, you'll get a URL like: `https://insightx-backend.onrender.com`

Test your backend:

1. Click on the URL or copy it
2. Add `/api/health` to the end: `https://insightx-backend.onrender.com/api/health`
3. You should see a JSON response indicating the server is running

Example response:
```json
{
  "status": "ok",
  "timestamp": "2025-12-21T...",
  "database": "connected"
}
```

## 🔧 Important Configuration Notes

### MongoDB Atlas Whitelist

Make sure to whitelist Render's IP addresses in MongoDB Atlas:

1. Go to MongoDB Atlas dashboard
2. Click **"Network Access"** in the left sidebar
3. Click **"Add IP Address"**
4. Select **"Allow Access from Anywhere"** (0.0.0.0/0) for now
5. Click **"Confirm"**

> **Security Note**: For production, you should whitelist only Render's specific IP ranges.

### CORS Configuration

After deploying your frontend to Vercel, update the `CORS_ORIGIN` environment variable:

1. Go to your Render dashboard
2. Click on your **insightx-backend** service
3. Go to **"Environment"** tab
4. Update `CORS_ORIGIN` to include your Vercel URL:
   ```
   https://your-app.vercel.app,http://localhost:3000
   ```
5. Click **"Save Changes"**
6. Your service will automatically redeploy

## 📝 Your Backend URL

After deployment, save your backend URL:

**Backend API URL**: `https://insightx-backend.onrender.com`

You'll need this URL when deploying your frontend to Vercel!

## 🐛 Troubleshooting

### Build Fails

**Issue**: Python dependencies fail to install

**Solution**: Render's Node environment includes Python. If it fails, try updating the build command:
```bash
npm install
```
(Remove the Python part if not needed initially)

### MongoDB Connection Error

**Issue**: Cannot connect to MongoDB Atlas

**Solution**: 
1. Check MongoDB Atlas Network Access allows all IPs (0.0.0.0/0)
2. Verify `MONGODB_URI` environment variable is correct
3. Check MongoDB Atlas cluster is running

### Application Crashes

**Issue**: App starts but crashes immediately

**Solution**:
1. Check the logs in Render dashboard
2. Verify all environment variables are set correctly
3. Make sure `PORT` is set to `3000`
4. Check that `index.js` exists in the `server` folder

### Free Tier Limitations

**Note**: Render's free tier:
- ⚠️ Spins down after 15 minutes of inactivity
- ⚠️ Takes 30-60 seconds to wake up on first request
- ✅ Perfect for testing and development
- 💡 Upgrade to Starter ($7/month) for always-on service

## ✅ Next Steps

After your backend is deployed:

1. ✅ Save your backend URL
2. ✅ Test all API endpoints
3. ✅ Deploy frontend to Vercel (next guide)
4. ✅ Update CORS settings with Vercel URL
5. ✅ Test full application flow

---

**Your backend is now live on Render!** 🎉

Next, we'll deploy the frontend to Vercel and connect it to this backend.
