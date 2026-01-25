# Learning Path Generator - Frontend Deployment
# Deploy the React frontend to a static hosting service

## Prerequisites
```bash
npm install
```

## Build for Production
```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

## Deployment Options

### 1. Vercel (Recommended for Next.js and Vite apps)
```bash
npm install -g vercel
vercel
```

### 2. Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### 3. GitHub Pages
Configure in package.json and deploy via GitHub Actions.

### 4. Docker
```bash
docker build -t learning-path-frontend .
docker run -p 5173:5173 learning-path-frontend
```

## Environment Configuration
Update `.env` file with your backend API URL:
```env
VITE_API_BASE_URL=https://your-backend-api.com
VITE_WS_URL=wss://your-backend-api.com/ws
```

## Performance Optimization
- Vite provides fast development and optimized production builds
- Tree-shaking and code splitting are automatic
- CSS is minified and optimized
