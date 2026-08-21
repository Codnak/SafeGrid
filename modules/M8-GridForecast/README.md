# Module 8: GridForecast — Spatial Hotspot Intelligence & Risk Analytics
> *"See the next incident before it happens."*

## 📦 What is GridForecast?
GridForecast aggregates geographical incident reports into 50m spatial cluster cells, computes dominant hazard categories, identifies 30-day velocity trends, and provides one-click compliance CSV downloads.

## 🚀 Standalone Value & Use Cases
- Campus security patrol route optimization
- Facilities resource allocation & lighting upgrades
- Actuarial & campus insurer compliance reporting

## 💻 3-Line Installation
```bash
cp -r modules/M8-GridForecast ./lib/modules/gridforecast
npm install papaparse @types/papaparse
```

## ⚡ API Surface
```typescript
import { getHotspotReport, exportHotspotsAsCSV } from './gridforecast';

// 1. Fetch top 5 hotspot clusters
const hotspots = await getHotspotReport(5);

// 2. Export to standard CSV string
const csvString = exportHotspotsAsCSV(hotspots);
console.log(csvString);
```
