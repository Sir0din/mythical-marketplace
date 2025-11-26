# Mythical Marketplace - Phase 1 MVP

A decentralized marketplace for Uruguoin (0uro) tokens on COTI Mainnet with escrow, cashback rewards, and multi-listing support.

## Project Structure

```
mythical-marketplace/
├── contracts/               # Smart contracts (Solidity)
│   └── MythicalMarketplace.sol
├── backend/                 # Node.js Express API
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API endpoints
│   ├── index.js
│   └── package.json
├── frontend/                # Next.js React app
│   ├── pages/
│   ├── components/
│   └── package.json
└── docs/                    # Documentation
    └── MARKETPLACE_SPEC.md
```

## Key Features

### Phase 1 MVP
- ✅ Fixed price listings (0uro currency)
- ✅ Escrow-based purchases with 14-day delivery window
- ✅ 2% cashback rewards for buyers
- ✅ 0.5% platform fee (0.3% ops, 0.15% community, 0.05% burned)
- ✅ Seller reputation tracking
- ✅ Dispute resolution mechanism

### Smart Contract (MythicalMarketplace.sol)

**Core Functions:**
- `createListing()` - Create new listing
- `purchaseWithUruguoin()` - Buy with escrow
- `confirmDelivery()` - Buyer confirms receipt
- `completeOrder()` - Release funds to seller + distribute rewards
- `raiseDispute()` - Raise dispute for resolution
- `refundOrder()` - Admin refund (after dispute)
- `withdraw()` - Withdraw pending balance

**State Variables:**
- Listing counter & mapping
- Order counter & mapping
- Seller/Buyer statistics
- Escrow balances
- Pending withdrawals

### Backend API Endpoints

**Listings**
- `GET /api/listings` - List all listings
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create listing
- `PUT /api/listings/:id` - Update listing
- `PATCH /api/listings/:id/cancel` - Cancel listing

**Orders** (coming in Phase 2)
- `GET /api/orders`
- `POST /api/orders`
- `PATCH /api/orders/:id/confirm`
- `PATCH /api/orders/:id/complete`

**Stats** (coming in Phase 2)
- `GET /api/stats/marketplace`
- `GET /api/stats/seller/:address`
- `GET /api/stats/buyer/:address`

### Token Specs

- **Contract**: 0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
- **Symbol**: 0uro
- **Decimals**: 6
- **Network**: COTI Mainnet
- **Total Supply**: 100,000,000

## Setup & Deployment

### Prerequisites
- Node.js 18+
- MongoDB running locally or Atlas
- Hardhat for contract deployment

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your config
npm run dev
```

**.env file:**
```
MONGODB_URI=mongodb://localhost:27017/mythical-marketplace
PORT=5000
JWT_SECRET=your_jwt_secret
COTI_RPC_URL=https://mainnet.coti.io:8545
CONTRACT_ADDRESS=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
URUGUOIN_TOKEN=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

**Environment Variables:**
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_CONTRACT_ADDRESS=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
NEXT_PUBLIC_URUGUOIN_TOKEN=0xc5bE5e1215363c6692a702F1Cd6c3Be3dacBbE77
```

### Contract Deployment

```bash
# Compile
hardhat compile

# Deploy to COTI Mainnet
hardhat run scripts/deploy.js --network coti

# Verify on block explorer
hardhat verify --network coti <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>
```

## Transaction Flow

1. **Create Listing**
   - Seller creates listing with title, price, description
   - Stored in DB + smart contract event

2. **Purchase**
   - Buyer calls `purchaseWithUruguoin(listingId)`
   - 0uro transferred to contract escrow
   - 2% cashback credited to buyer
   - Order created with ESCROWED status

3. **Delivery**
   - Seller ships product
   - Buyer receives & confirms via `confirmDelivery()`
   - Status: DELIVERED

4. **Completion**
   - Either party calls `completeOrder(orderId)`
   - Smart contract releases funds:
     - Seller: 99.5% of order amount
     - Platform: 0.5% fee (split: 0.3% ops, 0.15% community, 0.05% burned)
   - Status: COMPLETED

5. **Dispute (if needed)**
   - Either party calls `raiseDispute(orderId)` before completion
   - Admin reviews and calls `refundOrder(orderId)` if approved
   - Funds returned to buyer

## Security

- **ReentrancyGuard** on all withdrawal functions
- **Pausable** contract in case of emergency
- **Ownable** for admin functions
- **Escrow** prevents fund loss
- **Dispute mechanism** for buyer/seller protection

## Incentive Mechanisms

### For Buyers
- 2% cashback on all purchases (distributed as pending withdrawal)
- Can track cashback earned in profile

### For Sellers
- Keep 99.5% of sale price
- Build reputation through ratings
- Featured listings available (Phase 2)

### For Platform
- 0.5% fee from all transactions
- Growing total transaction volume
- Deflationary token burn (0.05% of fees)

## Next Steps (Phase 2)

- [ ] Auction listing support
- [ ] Subscription/recurring payments
- [ ] Bundle listings
- [ ] Featured/promoted listings
- [ ] Advanced seller bonuses
- [ ] Referral system (10% of first purchase)
- [ ] Reputation NFTs
- [ ] DAO governance setup

## Testing

```bash
# Backend
cd backend && npm test

# Contracts
hardhat test

# Frontend
cd frontend && npm test
```

## Monitoring

- API health: `GET http://localhost:5000/health`
- Database: MongoDB Atlas dashboard
- Blockchain: Scan COTI Mainnet explorer for contract interactions

## Support

For issues or questions, refer to the MARKETPLACE_SPEC.md for architecture details.
