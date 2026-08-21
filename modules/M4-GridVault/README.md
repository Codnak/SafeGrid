# Module 4: GridVault — Evidence Vault & Whistleblower Shield
> *"Evidence protected, identity untouched."*

## 📦 What is GridVault?
GridVault provides secure, cryptographic evidence storage with signed-URL access gating and an append-only immutable chain-of-custody audit log. It also features a zero-knowledge reporter identity shield for sensitive harassment / Title IX reports.

## 🚀 Standalone Value & Use Cases
- Whistleblower & fraud compliance hotlines
- HR ethics & Title IX investigations
- Secure insurance claims evidence repository

## 💻 3-Line Installation
```bash
cp -r modules/M4-GridVault ./lib/modules/gridvault
```

## ⚡ API Surface
```typescript
import { requestPhotoAccess, getAccessLog } from './gridvault';

// 1. Request gated photo access (automatically logs requester UID & timestamp)
const signedUrl = await requestPhotoAccess('inc-001', 'Officer Dave');

// 2. Fetch full chain of custody access timeline
const logs = await getAccessLog('inc-001');
console.log('Access audit trail:', logs);
```
