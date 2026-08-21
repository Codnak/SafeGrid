interface Props {
  score: number;
  showLabel?: boolean;
}

export default function TrustBadge({ score, showLabel }: Props) {
  const color = score >= 80 ? 'bg-green-500' : score >= 50 ? 'bg-yellow-400 text-black' : 'bg-red-500';
  const label = score >= 80 ? 'Trusted' : score >= 50 ? 'Caution' : 'Low Trust';

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white ${color}`}>
      ⭐ {score}
      {showLabel && <span className="opacity-80 ml-0.5">({label})</span>}
    </span>
  );
}
