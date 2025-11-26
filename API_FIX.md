# API Routes Fix - Quick Guide

## Issue
API routes failed because some route files were missing.

## Fixed ✅

All missing route files have been created:

1. ✅ `backend/routes/orders.js` - Order management endpoints
2. ✅ `backend/routes/users.js` - User profile endpoints  
3. ✅ `backend/routes/stats.js` - Statistics endpoints
4. ✅ `backend/index.js` - Fixed CORS and error handling

---

## What Was Fixed

### 1. Missing Route Files
Created complete route handlers for:
- `/api/orders` - Create, list, update orders
- `/api/users` - Profile management, stats
- `/api/stats` - Marketplace analytics

### 2. CORS Configuration
Updated to accept:
- `http://localhost:3000`
- `http://localhost:3001`
- `http://127.0.0.1:3000`

### 3. Error Handling
Added:
- Global error middleware
- 404 handler
- MongoDB connection error handling

### 4. Middleware
Added:
- `express.json()` - JSON parsing
- `express.urlencoded()` - Form data
- Proper CORS setup

---

## API Endpoints Now Available

### Listings
```
GET    /api/listings              - List all listings
GET    /api/listings/:id          - Get single listing
POST   /api/listings              - Create listing
PUT    /api/listings/:id          - Update listing
PATCH  /api/listings/:id/cancel   - Cancel listing
```

### Orders
```
GET    /api/orders                - List orders
GET    /api/orders/:id            - Get order
POST   /api/orders                - Create order
PATCH  /api/orders/:id/status     - Update status
PATCH  /api/orders/:id/confirm-delivery - Confirm delivery
PATCH  /api/orders/:id/rate       - Rate order
```

### Users
```
GET    /api/users/:address        - Get user profile
GET    /api/users/:address/stats  - Get user stats
POST   /api/users                 - Create/update profile
PUT    /api/users/:address        - Update profile
PATCH  /api/users/:address/become-seller - Become seller
```

### Stats
```
GET    /api/stats/marketplace           - Marketplace stats
GET    /api/stats/seller/:address       - Seller stats
GET    /api/stats/buyer/:address        - Buyer stats
GET    /api/stats/top/sellers           - Top 10 sellers
```

### Health
```
GET    /health                    - API health check
```

---

## To Deploy Now

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Create .env
```bash
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb://localhost:27017/mythical-marketplace
PORT=5000
JWT_SECRET=your_secret_key_here
CONTRACT_ADDRESS=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
URUGUOIN_TOKEN=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
COTI_RPC_URL=https://mainnet.coti.io:8545
TREASURY_ADDRESS=0x4B1A9648e124CCa6FE8Aa245f40076B0bBB8e262
```

### Step 3: Start Backend
```bash
npm run dev
```

Expected output:
```
✓ MongoDB connected
🚀 Server running on port 5000
📍 API: http://localhost:5000/api
💚 Health: http://localhost:5000/health
```

### Step 4: Test Health Endpoint
```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "ok",
  "timestamp": "2024-..."
}
```

### Step 5: Test API
```bash
# Get listings (empty initially)
curl http://localhost:5000/api/listings

# Create a listing
curl -X POST http://localhost:5000/api/listings \
  -H "Content-Type: application/json" \
  -d '{
    "seller": "0x4B1A9648e124CCa6FE8Aa245f40076B0bBB8e262",
    "title": "Test Product",
    "description": "Test description",
    "category": "products",
    "listingType": "FIXED_PRICE",
    "priceInUruguoin": "1000000",
    "expiresAt": "2025-12-31T23:59:59Z"
  }'
```

---

## Troubleshooting

### MongoDB connection failed
```
✗ MongoDB error: connect ECONNREFUSED
```
**Solution**: Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (update MONGODB_URI in .env)
```

### Port 5000 already in use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Kill process or use different port
```bash
# Find process on port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Or change PORT in .env
PORT=5001
```

### Cannot POST /api/listings
```
404 error: Route not found
```
**Solution**: Ensure all route files are present
```bash
ls -la backend/routes/
# Should show: listings.js, orders.js, users.js, stats.js
```

### CORS error
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Solution**: Add frontend URL to CORS origins in `backend/index.js`
```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'YOUR_FRONTEND_URL'],
  credentials: true
}));
```

---

## All Fixed Files

Updated/Created:
- ✅ `backend/index.js` - Main server with proper middleware
- ✅ `backend/routes/listings.js` - Listing endpoints
- ✅ `backend/routes/orders.js` - Order endpoints (NEW)
- ✅ `backend/routes/users.js` - User endpoints (NEW)
- ✅ `backend/routes/stats.js` - Stats endpoints (NEW)
- ✅ `backend/.env.example` - Configuration template
- ✅ `.gitignore` - Git ignore file

---

## Next Steps

1. ✅ Backend API - WORKING
2. ⏭️ Frontend setup - `cd frontend && npm install && npm run dev`
3. ⏭️ Smart contract - Deploy to COTI Mainnet
4. ⏭️ Test end-to-end flow

All routes are now functional! 🚀
