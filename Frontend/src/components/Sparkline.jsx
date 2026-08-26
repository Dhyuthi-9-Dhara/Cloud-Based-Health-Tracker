// Minimal, dependency-free line sparkline. Expects `points` as an array of numbers.
// Optionally accepts a second series (secondaryPoints) rendered in its own color,
// each series scaled independently so different units (kg vs bpm) both read clearly.
export default function Sparkline({
    points = [],
    secondaryPoints = null,
    width = 320,
    height = 80,
    color = 'var(--primary)',
    secondaryColor = 'var(--color-danger)',
}) {
    if (!points || points.length === 0) {
        return (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '20px 0' }}>
                Not enough readings yet to show a trend.
            </div>
        );
    }

    const padding = 10;

    const buildPath = (series) => {
        if (!series || series.length === 0) return null;
        const min = Math.min(...series);
        const max = Math.max(...series);
        const range = max - min || 1;

        const coords = series.map((p, i) => {
            const x = series.length === 1 ? width / 2 : padding + (i * (width - padding * 2)) / (series.length - 1);
            const y = height - padding - ((p - min) / range) * (height - padding * 2);
            return [x, y];
        });

        const linePath = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
        const areaPath = `${linePath} L${coords[coords.length - 1][0]},${height} L${coords[0][0]},${height} Z`;
        return { coords, linePath, areaPath };
    };

    const primary = buildPath(points);
    const secondary = secondaryPoints ? buildPath(secondaryPoints) : null;

    return (
        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none">
            <defs>
                <linearGradient id="sparklineFillPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.18" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>

            {/* Only fill the area under the primary series to avoid visual clutter with two series */}
            {!secondary && <path d={primary.areaPath} fill="url(#sparklineFillPrimary)" stroke="none" />}

            <path d={primary.linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {primary.coords.map(([x, y], i) => (
                <circle key={`p-${i}`} cx={x} cy={y} r={i === primary.coords.length - 1 ? 5 : 3.5} fill="#ffffff" stroke={color} strokeWidth="2" />
            ))}

            {secondary && (
                <>
                    <path d={secondary.linePath} fill="none" stroke={secondaryColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    {secondary.coords.map(([x, y], i) => (
                        <circle key={`s-${i}`} cx={x} cy={y} r={i === secondary.coords.length - 1 ? 5 : 3.5} fill="#ffffff" stroke={secondaryColor} strokeWidth="2" />
                    ))}
                </>
            )}
        </svg>
    );
}