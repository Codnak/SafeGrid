import { HotspotCell, CATEGORY_LABELS } from '../lib/types';

interface Props {
  hotspots: HotspotCell[];
  onExportCSV?: () => void;
}

export default function HotspotTable({ hotspots, onExportCSV }: Props) {
  return (
    <div className="bg-[#ffffff] rounded-2xl border border-[#e2ebdf] shadow-xs overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-[#e2ebdf]">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#b7102a] text-[20px]">local_fire_department</span>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161d16]">
            GridForecast Hotspot Clusters (M8)
          </h3>
        </div>
        {onExportCSV && (
          <button
            onClick={onExportCSV}
            className="flex items-center gap-1.5 bg-[#edf6ea] hover:bg-[#dce5d9] text-[#2b6485] font-bold text-xs px-3.5 py-1.5 rounded-lg transition-colors border border-[#d4ddd1]"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export CSV</span>
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f3fcf0] border-b border-[#e2ebdf] text-[#5b403f] font-mono font-semibold uppercase tracking-wider">
            <tr>
              <th className="p-3">Rank</th>
              <th className="p-3">Coordinates</th>
              <th className="p-3">Incidents (30d)</th>
              <th className="p-3">Dominant Category</th>
              <th className="p-3">Avg Severity</th>
              <th className="p-3">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2ebdf]">
            {hotspots.map((h, i) => (
              <tr key={h.id} className="hover:bg-[#f3fcf0]/60 transition-colors">
                <td className="p-3 font-mono font-bold text-[#b7102a]">#{i + 1}</td>
                <td className="p-3 font-mono font-medium text-[#161d16]">
                  {h.lat.toFixed(4)}° N, {h.lng.toFixed(4)}° E
                </td>
                <td className="p-3">
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#ffdad8] text-[#b7102a]">
                    {h.incidentCount} reports
                  </span>
                </td>
                <td className="p-3 font-medium capitalize text-[#161d16]">
                  {CATEGORY_LABELS[h.dominantCategory] || h.dominantCategory}
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-[#e2ebdf] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${h.avgSeverityScore}%`, background: '#b7102a' }}
                      />
                    </div>
                    <span className="font-mono text-[11px] text-[#5b403f]">
                      {h.avgSeverityScore.toFixed(0)}
                    </span>
                  </div>
                </td>
                <td className="p-3">
                  <span
                    className={`inline-flex items-center gap-0.5 font-bold ${
                      h.trendDirection === 'up'
                        ? 'text-[#b7102a]'
                        : h.trendDirection === 'down'
                        ? 'text-[#3FB950]'
                        : 'text-[#5b403f]'
                    }`}
                  >
                    {h.trendDirection === 'up' ? '▲ High Alert' : h.trendDirection === 'down' ? '▼ Declining' : '― Stable'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
