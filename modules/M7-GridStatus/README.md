# Module 7: GridStatus — Public Safety Sentinel & REST API Widget
> *"Campus safety, transparent by default."*

## 📦 What is GridStatus?
GridStatus provides an embeddable real-time safety status shield, aggregate anonymized statistics, and a zero-authentication JSON REST endpoint for campus portals, insurer scoring, and external monitors.

## 🚀 Standalone Value & Use Cases
- University public safety transparency portals
- Mobile campus app embedded safety widgets
- Insurance risk & actuarial assessment APIs

## 💻 3-Line Installation
```bash
cp -r modules/M7-GridStatus ./lib/modules/gridstatus
```

## ⚡ API Surface
```typescript
import { getCampusStatus } from './gridstatus';

// 1. Fetch current status summary
const status = await getCampusStatus();
console.log(status);
// {
//   activeCritical: 0,
//   activeHigh: 1,
//   totalActive: 4,
//   campusStatus: 'calm',
//   lastUpdated: '11:45 PM'
// }
```

## 🌐 Public REST API
```http
GET /api/status HTTP/1.1
Host: localhost:3000
```
