import { useCallback, useMemo, useRef, useState } from "react";

const gdpValues = [500000, 800000, 1200000, 1600000];

const getRecentMonthLabels = (count: number) => {
  const currentMonth = new Date();
  currentMonth.setDate(1);

  return Array.from({ length: count }, (_, i) => {
    const date = new Date(currentMonth);
    date.setMonth(currentMonth.getMonth() - (count - i - 1));

    return date.toLocaleString("en-US", { month: "short" }).toUpperCase();
  });
};

const monthLabels = getRecentMonthLabels(gdpValues.length);

const data = gdpValues.map((value, i) => ({
  name: monthLabels[i],
  value,
}));

interface Point {
  x: number;
  y: number;
}

// Monotone cubic Hermite spline (Fritsch-Carlson) matching Recharts type="monotone"
function buildMonotonePath(points: Point[]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x} ${points[0].y}`;

  const dx: number[] = [];
  const dy: number[] = [];
  const slopes: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    slopes[i] = dy[i] / (dx[i] || 1);
  }

  const tangents: number[] = new Array(n);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      const common = dx[i - 1] + dx[i];
      tangents[i] =
        (3 * common) /
        ((common + dx[i]) / slopes[i - 1] + (common + dx[i - 1]) / slopes[i]);
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const h = dx[i] / 3;
    const cp1x = p0.x + h;
    const cp1y = p0.y + tangents[i] * h;
    const cp2x = p1.x - h;
    const cp2y = p1.y - tangents[i + 1] * h;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }

  return d;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 200;
const PADDING = { top: 14, right: 20, bottom: 28, left: 20 };

const GdpGraphCard = () => {
  const [activeIndex, setActiveIndex] = useState(data.length - 1);
  const [isHovered, setIsHovered] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const chartGeometry = useMemo(() => {
    const plotWidth = CHART_WIDTH - PADDING.left - PADDING.right;
    const plotHeight = CHART_HEIGHT - PADDING.top - PADDING.bottom;
    const maxVal = Math.max(...data.map((d) => d.value));
    const minVal = 0;
    const valueRange = Math.max(maxVal - minVal, 1);

    const points: Point[] = data.map((item, i) => ({
      x:
        PADDING.left +
        (data.length > 1 ? (i / (data.length - 1)) * plotWidth : plotWidth / 2),
      y:
        PADDING.top +
        plotHeight -
        ((item.value - minVal) / valueRange) * plotHeight,
    }));

    const linePath = buildMonotonePath(points);
    const baselineY = PADDING.top + plotHeight;
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${points[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
        : "";

    return { points, linePath, areaPath, baselineY };
  }, []);

  const updateIndexFromClientX = useCallback(
    (clientX: number) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return;

      const svgX = ((clientX - rect.left) / rect.width) * CHART_WIDTH;
      let nearestIdx = 0;
      let minDist = Infinity;
      chartGeometry.points.forEach((pt, idx) => {
        const dist = Math.abs(pt.x - svgX);
        if (dist < minDist) {
          minDist = dist;
          nearestIdx = idx;
        }
      });

      setActiveIndex(nearestIdx);
      setIsHovered(true);
    },
    [chartGeometry.points],
  );

  const currentItem = data[activeIndex] || data[data.length - 1];
  const prevItem = data[activeIndex - 1];

  const percentage = prevItem
    ? ((currentItem.value - prevItem.value) / prevItem.value) * 100
    : 0;

  const isPositive = percentage >= 0;
  const gdpValue =
    currentItem.value >= 1000000
      ? `${(currentItem.value / 1000000).toLocaleString(undefined, {
          maximumFractionDigits: 1,
        })}m`
      : `${(currentItem.value / 1000).toLocaleString(undefined, {
          maximumFractionDigits: 0,
        })}k`;

  const activePoint = chartGeometry.points[activeIndex];
  const tooltipLeftPct = activePoint
    ? Math.min(88, Math.max(12, (activePoint.x / CHART_WIDTH) * 100))
    : 50;
  const tooltipTopPct = activePoint
    ? Math.max(8, (activePoint.y / CHART_HEIGHT) * 100)
    : 50;

  return (
    <div className="bg-[#0F0F0F] rounded-2xl md:p-8 p-4 h-full flex flex-col relative overflow-hidden">
      <div className="flex justify-between items-start mb-4 z-10 w-full">
        <div className="text-heading-7 md:text-heading-6 md:!text-[25px] !font-medium">
          <div className="text-white tabular-nums">${gdpValue}+ in</div>
          <div className="text-[#5F5F5F]">Community GDP</div>
        </div>
        <div className="flex flex-col md:flex-row md:items-center gap-0.5 md:gap-2 text-xs justify-self-end">
          <span
            className={`px-2 py-1 rounded flex items-center gap-1 tabular-nums ${
              isPositive
                ? "bg-[#1A1A1A] text-[#00AD66]"
                : "bg-[#1A1A1A] text-error"
            }`}
          >
            <svg
              className={`w-3 h-3 transition-transform duration-200 ${!isPositive ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
            {Math.abs(percentage).toFixed(2)}%
          </span>
          <span className="text-[#555]">vs Last Month</span>
        </div>
      </div>

      <div
        className="flex-1 w-full relative min-h-[200px] md:-ml-2 select-none"
        onMouseMove={(e) => updateIndexFromClientX(e.clientX)}
        onMouseLeave={() => {
          setIsHovered(false);
          setActiveIndex(data.length - 1);
        }}
        onTouchStart={(e) => {
          if (e.touches[0]) updateIndexFromClientX(e.touches[0].clientX);
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) updateIndexFromClientX(e.touches[0].clientX);
        }}
        onTouchEnd={() => {
          setIsHovered(false);
          setActiveIndex(data.length - 1);
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="Community GDP growth chart"
        >
          <defs>
            <linearGradient id="gdpAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00AD66" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#00AD66" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Vertical Grid Lines */}
          {chartGeometry.points.map((pt, i) => (
            <line
              key={data[i].name}
              x1={pt.x}
              y1={PADDING.top}
              x2={pt.x}
              y2={chartGeometry.baselineY}
              stroke="#222"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {/* Area Fill */}
          <path d={chartGeometry.areaPath} fill="url(#gdpAreaGradient)" />

          {/* Smooth Line */}
          <path
            d={chartGeometry.linePath}
            fill="none"
            stroke="#00AD66"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Active Data Point (perfectly circular non-stretched dot) */}
        {isHovered && activePoint && (
          <div
            className="pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-[#00AD66] shadow-[0_0_8px_rgba(0,173,102,0.6)] transition-[left,top] duration-150 ease-out"
            style={{
              left: `${(activePoint.x / CHART_WIDTH) * 100}%`,
              top: `${(activePoint.y / CHART_HEIGHT) * 100}%`,
            }}
          />
        )}

        {/* X-Axis Month Labels (crisp non-stretched HTML overlay) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-[3.1%] text-[10px] font-medium text-[#444]">
          {data.map((item, idx) => (
            <span
              key={item.name}
              className={`transition-colors duration-200 ${
                isHovered && activeIndex === idx ? "text-white/80" : ""
              }`}
            >
              {item.name}
            </span>
          ))}
        </div>

        {/* Floating Tooltip */}
        {isHovered && (
          <div
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[140%] bg-[#222] px-3 py-1.5 rounded text-xs text-[#aaa] border border-[#333] whitespace-nowrap shadow-lg tabular-nums transition-[left,top] duration-150 ease-out"
            style={{
              left: `${tooltipLeftPct}%`,
              top: `${tooltipTopPct}%`,
            }}
          >
            $ {currentItem.value.toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
};

export default GdpGraphCard;
