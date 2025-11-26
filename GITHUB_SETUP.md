# GitHub Setup Guide

## Initial Setup

### 1. Initialize Git (if not already done)
```bash
cd ~/mythical-marketplace
git init
git config user.name "Your Name"
git config user.email "your@email.com"
```

### 2. Create GitHub Repository
1. Go to https://github.com/new
2. Name it: `mythical-marketplace`
3. Description: "Decentralized marketplace for Uruguoin (0uro) on COTI Mainnet"
4. Make it Public (for open source) or Private
5. Click "Create repository"

### 3. Add Remote & Initial Commit
```bash
# Add remote
git remote add origin https://github.com/YOUR_USERNAME/mythical-marketplace.git

# Create first commit
git add .
git commit -m "Initial commit: Phase 1 MVP with smart contract, backend API, and frontend"

# Push to GitHub (use main or master depending on GitHub default)
git branch -M main
git push -u origin main
```

---

## Project Structure for GitHub

```
mythical-marketplace/
├── .github/
│   └── workflows/              (CI/CD workflows)
│       ├── test.yml
│       └── deploy.yml
│
├── contracts/
│   ├── MythicalMarketplace.sol
│   ├── package.json
│   └── scripts/
│       └── deploy.js
│
├── backend/
│   ├── src/ or ./              (Node.js backend)
│   ├── models/
│   ├── routes/
│   ├── index.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── pages/
│   ├── components/
│   ├── public/
│   ├── package.json
│   ├── next.config.js
│   └── .env.example
│
├── docs/
│   └── *.md                    (Documentation)
│
├── .gitignore
├── README.md
├── LICENSE (MIT recommended)
└── DEPLOYMENT.md
```

---

## Recommended Workflows

### 1. Protect Main Branch
```
Settings → Branches → Add Rule → "main"
✓ Require pull request reviews before merging
✓ Require status checks to pass
✓ Include administrators
```

### 2. Add GitHub Actions (CI/CD)

**`.github/workflows/test.yml`** - Test on push:
```yaml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: cd backend && npm install && npm test
      - run: cd frontend && npm install && npm test
```

### 3. Set Up Secrets for Deployment
```
Settings → Secrets and variables → Actions → New repository secret

Add:
- MONGODB_URI
- JWT_SECRET
- PRIVATE_KEY (contract deployer)
- COTI_RPC_URL
```

---

## Collaboration Best Practices

### Branching Strategy
```bash
# Feature branches
git checkout -b feature/auction-listings
git checkout -b feature/referral-system

# Bug fixes
git checkout -b fix/escrow-issue

# Always pull before creating a branch
git pull origin main
```

### Commit Messages
```
feat: Add auction listing support
fix: Resolve cashback calculation bug
docs: Update deployment guide
refactor: Reorganize API routes
test: Add order completion tests
```

### Pull Requests
1. Create PR with clear description
2. Link related issues
3. Request reviews
4. Wait for CI/CD to pass
5. Merge when approved

---

## Recommended Files to Add

### LICENSE (MIT)
```bash
# Copy MIT license to repo
curl https://opensource.org/licenses/MIT -o LICENSE
```

### CONTRIBUTING.md
```
# Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

See DEPLOYMENT.md for setup instructions.
```

### CODE_OF_CONDUCT.md
Standard community guidelines

---

## Development Workflow

### For Local Development
```bash
# Clone repo
git clone https://github.com/YOUR_USERNAME/mythical-marketplace.git
cd mythical-marketplace

# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your values
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev

# Smart contract (new terminal)
cd contracts
npm install
hardhat compile
```

### Before Pushing
```bash
# Update .gitignore to exclude:
- node_modules/
- .env (use .env.example instead)
- build artifacts
- logs

# Test everything
npm test

# Push
git add .
git commit -m "meaningful message"
git push origin feature/branch-name
```

---

## GitHub Pages (Optional - for documentation)

```yaml
# .github/workflows/docs.yml
name: Deploy Docs
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm run build:docs
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./docs-build
```

---

## Repository Labels (Optional)

Create labels for organization:
- `bug` - Something isn't working
- `feature` - New feature
- `enhancement` - Improvement
- `documentation` - Docs
- `good first issue` - For contributors
- `Phase 2` - Next phase features
- `blocked` - Needs unblocking

---

## Security

1. **Never commit secrets**
   - Use `.env.example` as template
   - Add `.env` to `.gitignore`

2. **Protect branches**
   - Require PR reviews
   - Require status checks

3. **Use GitHub Secrets**
   - Store sensitive keys
   - Use in CI/CD workflows

4. **Code scanning**
   - Enable GitHub Security tab
   - Review alerts

---

## First Push Checklist

- [ ] Repository created on GitHub
- [ ] Remote added locally
- [ ] .gitignore configured
- [ ] All code committed
- [ ] README updated with GitHub links
- [ ] LICENSE added
- [ ] First push to main
- [ ] Branch protection enabled
- [ ] Secrets configured
- [ ] CI/CD workflows set up

---

## Useful GitHub Links

- **Your repo**: `https://github.com/YOUR_USERNAME/mythical-marketplace`
- **Issues**: `/issues`
- **Pull Requests**: `/pulls`
- **Settings**: `/settings`
- **Actions**: `/actions`

Good luck! 🚀
