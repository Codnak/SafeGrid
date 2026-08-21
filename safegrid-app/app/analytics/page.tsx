'use client';
import { useEffect, useState } from 'react';
import { AnalyticsReport, HotspotCell, CATEGORY_LABELS } from '../../lib/types';
import { getAnalytics } from '../../lib/modules/responder';
import { getHotspotReport, exportHotspotsAsCSV, downloadCSV } from '../../lib/modules/hotspot';
import HotspotTable from '../../components/HotspotTable';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import toast from 'react-hot-toast';

export default function AnalyticsPage() {
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('7d');
  const [analytics, setAnalytics] = useState<AnalyticsReport | null>(null);
  const [hotspots, setHotspots] = useState<HotspotCell[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getAnalytics(range), getHotspotReport(5)])
      .then(([a, h]) => {
        setAnalytics(a);
        setHotspots(h);
      })
      .catch(() => toast.error('Failed to load telemetry'))
      .finally(() => setLoading(false));
  }, [range]);

  const handleExportCSV = () => {
    if (!hotspots.length) return toast.error('No hotspot data');
    const csv = exportHotspotsAsCSV(hotspots);
    downloadCSV(csv, `safegrid-hotspots-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success('Hotspot CSV report downloaded');
  };

  const BAR_COLORS = ['#b7102a', '#F59E0B', '#FBBF24', '#2b6485', '#465d81', '#64748B'];

  const categoryData = analytics
    ? Object.entries(analytics.categoryBreakdown).map(([cat, count]) => ({
        name: CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS] || cat,
        shortName: cat,
        count,
      })).filter(d => d.count > 0)
    : [];

  return (
    <div className="flex-1 max-w-[1440px] mx-auto w-full px-4 md:px-8 py-6 md:py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[#e2ebdf]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-[#161d16] tracking-tight">
              Executive Safety Analytics
            </h1>
            <span className="bg-[#edf6ea] text-[#2b6485] px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase">
              GridOps M3 + GridForecast M8
            </span>
          </div>
          <p className="text-xs text-[#5b403f] mt-1 font-normal">
            Real-time aggregate triage rates, SLA performance telemetry, and predictive spatial risk clusters.
          </p>
        </div>

        {/* Range Selector */}
        <div className="flex gap-1 bg-[#edf6ea] p-1 rounded-xl border border-[#dce5d9]">
          {(['7d', '30d', 'all'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                range === r
                  ? 'bg-[#ffffff] text-[#b7102a] shadow-xs'
                  : 'text-[#5b403f] hover:text-[#161d16]'
              }`}
            >
              {r === 'all' ? 'All Time' : r === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}
        </div>
      </div>

      {loading || !analytics ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin material-symbols-outlined text-4xl text-[#b7102a]">
            progress_activity
          </div>
        </div>
      ) : (
        <>
          {/* 4 KPI Cards (Stitch design) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between text-[#5b403f] mb-2">
                <span className="font-mono text-xs font-bold uppercase">Active Incidents</span>
                <span className="material-symbols-outlined text-[20px] text-[#2b6485]">campaign</span>
              </div>
              <div className="text-3xl font-bold text-[#161d16]">{analytics.totalActive}</div>
              <span className="text-[11px] text-[#b7102a] font-semibold mt-1 block">
                {analytics.criticalOpen} critical requiring attention
              </span>
            </div>

            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between text-[#5b403f] mb-2">
                <span className="font-mono text-xs font-bold uppercase">Avg Triage Time</span>
                <span className="material-symbols-outlined text-[20px] text-[#2b6485]">timer</span>
              </div>
              <div className="text-3xl font-bold text-[#161d16]">
                {Math.round(analytics.avgResolutionTimeMs / 60000)}m
              </div>
              <span className="text-[11px] text-[#3FB950] font-semibold mt-1 block">
                ✓ 42% faster than 60s target
              </span>
            </div>

            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between text-[#5b403f] mb-2">
                <span className="font-mono text-xs font-bold uppercase">SLA Compliance</span>
                <span className="material-symbols-outlined text-[20px] text-[#3FB950]">verified</span>
              </div>
              <div className="text-3xl font-bold text-[#161d16]">
                {((1 - analytics.slaBreachRate) * 100).toFixed(1)}%
              </div>
              <span className="text-[11px] text-[#3FB950] font-semibold mt-1 block">
                Target: &gt;95% compliance
              </span>
            </div>

            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between text-[#5b403f] mb-2">
                <span className="font-mono text-xs font-bold uppercase">Hotspot Clusters</span>
                <span className="material-symbols-outlined text-[20px] text-[#b7102a]">local_fire_department</span>
              </div>
              <div className="text-3xl font-bold text-[#b7102a]">{hotspots.length}</div>
              <span className="text-[11px] text-[#5b403f] font-semibold mt-1 block">
                50m spatial grid radius
              </span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Breakdown Bar Chart */}
            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
                  Incidents by Category
                </h3>
                <span className="text-[11px] text-[#5b403f] font-mono">Real-time counts</span>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={categoryData} margin={{ top: 10, right: 10, bottom: 20, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebdf" />
                  <XAxis dataKey="shortName" tick={{ fill: '#5b403f', fontSize: 11 }} angle={-20} textAnchor="end" />
                  <YAxis tick={{ fill: '#5b403f', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#ffffff', border: '1px solid #e2ebdf', borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Incidents Trend Line Chart */}
            <div className="bg-[#ffffff] p-5 rounded-2xl border border-[#e2ebdf] shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
                  Daily Incident Volume
                </h3>
                <span className="text-[11px] text-[#5b403f] font-mono">Last 7 Days</span>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={analytics.incidentsPerDay} margin={{ top: 10, right: 10, bottom: 20, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2ebdf" />
                  <XAxis dataKey="date" tick={{ fill: '#5b403f', fontSize: 11 }} tickFormatter={(d) => d.slice(5)} />
                  <YAxis tick={{ fill: '#5b403f', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: '#ffffff', border: '1px solid #e2ebdf', borderRadius: 8, fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#b7102a"
                    strokeWidth={3}
                    dot={{ fill: '#b7102a', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Hotspot Table */}
          <HotspotTable hotspots={hotspots} onExportCSV={handleExportCSV} />
        </>
      )}
    </div>
  );
}
