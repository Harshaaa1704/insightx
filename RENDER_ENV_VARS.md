# Quick Reference: Environment Variables for Render

Copy and paste these into Render's Environment Variables section:

## Required Environment Variables

```
NODE_ENV=production
PORT=3000
HOST=0.0.0.0
MONGODB_URI=mongodb+srv://sriharha:tumma143@cluster0.uqdelqa.mongodb.net/kochi_metro_ai?retryWrites=true&w=majority
JWT_SECRET=[GENERATE_THIS]
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
AI_SERVICE_URL=http://localhost:5000
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=16777216
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Generate JWT_SECRET

Run this command in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output and use it as your JWT_SECRET value.

## Update After Frontend Deployment

After deploying to Vercel, update CORS_ORIGIN:
```
CORS_ORIGIN=https://your-app.vercel.app,http://localhost:3000
```

## Render Configuration Summary

- **Root Directory**: `server`
- **Build Command**: `npm install && pip install -r requirements.txt`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
