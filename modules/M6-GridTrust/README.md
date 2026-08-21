# Module 6: GridTrust — Reporter Trust & Verification Layer
> *"Signal over noise, without unmasking anyone."*

## 📦 What is GridTrust?
GridTrust tracks crowd-sourced report accuracy using an adaptive 0-100 reputation score. False reports result in automated deductions, and low-trust submissions are flagged and re-weighted.

## 🚀 Standalone Value & Use Cases
- Civic reporting spam & vandalism prevention
- Citizen reporting authenticity verification
- Community feedback scoring

## 💻 3-Line Installation
```bash
cp -r modules/M6-GridTrust ./lib/modules/gridtrust
```

## ⚡ API Surface
```typescript
import { getTrustScore, decrementTrustScore, getTrustBadgeColor } from './gridtrust';

// 1. Get reporter's current trust score
const score = await getTrustScore('user_123'); // e.g. 95

// 2. Decrement on confirmed false report
await decrementTrustScore('user_123', 20, 'False fire alarm report');

// 3. UI Badge color helper
const badgeColor = getTrustBadgeColor(score); // 'green' | 'yellow' | 'red'
```
