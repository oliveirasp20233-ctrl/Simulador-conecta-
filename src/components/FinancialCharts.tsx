import React, { useMemo, useState } from 'react';
import {
  AdminPricingConfig,
  QuoteBreakdown,
  SimulatorInput,
} from '../types/pricing';
import {
  calculateQuote,
  formatBRL,
  formatPercent,
} from '../utils/calculator';

interface FinancialChartsProps {
  config: AdminPricingConfig;
  input: SimulatorInput;
  quote: QuoteBreakdown;
}

export const FinancialCharts: React.FC<FinancialChartsProps> = ({
  config,
  input,
  quote,
}) => {
  const [hoveredQualityId, setHoveredQualityId] = useState<string | null>(null);
  const [hoveredScaleIdx, setHoveredScaleIdx] = useState<number | null>(null);

  // 1. Price composition segments per unit
  const priceTotal = Math.max(0.01, quote.finalUnitPrice);
  const profitPositive = Math.max(0, quote.profitPerUnit);
  const compositionSegments = [
    {
      label: 'Camiseta Base',
      value: quote.shirtCost,
      color: '#52525B',
      pct: (quote.shirtCost / priceTotal) * 100,
    },
    {
      label: 'DTF + Perda',
      value: quote.dtfCostPerUnit,
      color: '#F4F4F5',
      pct: (quote.dtfCostPerUnit / priceTotal) * 100,
    },
    {
      label: 'Operacional + Adic.',
      value: quote.operationalTotalPerUnit,
      color: '#9C7A1C',
      pct: (quote.operationalTotalPerUnit / priceTotal) * 100,
    },
    {
      label: 'Lucro Líquido',
      value: profitPositive,
      color: '#D4AF37',
      pct: (profitPositive / priceTotal) * 100,
    },
  ];

  // 2. Quality comparison using current print specs & quantity
  const qualityComparisons = useMemo(() => {
    return config.qualities.map((q) => {
      const qQuote = calculateQuote({ ...input, qualityId: q.id }, config);
      return {
        id: q.id,
        name: q.name,
        cost: qQuote.totalUnitCost,
        price: qQuote.finalUnitPrice,
        profit: qQuote.profitPerUnit,
        margin: qQuote.effectiveMarginPercent,
      };
    });
  }, [config, input]);

  const maxQualityPrice = Math.max(
    1,
    ...qualityComparisons.map((item) => Math.max(item.price, item.cost))
  );

  // 3. Scale curve (DTF efficiency & cost per unit across 1..100 units)
  const scaleQuantities = [1, 2, 5, 10, 20, 30, 50, 75, 100];
  const scalePoints = useMemo(() => {
    return scaleQuantities.map((qty) => {
      const q = calculateQuote({ ...input, quantity: qty }, config);
      return {
        qty,
        dtfPerUnit: q.dtfCostPerUnit,
        unitCost: q.totalUnitCost,
        unitPrice: q.finalUnitPrice,
        utilization: q.packing.utilizationPercent,
        totalProfit: q.totalProfit,
      };
    });
  }, [config, input]);

  const minScalePrice = Math.min(...scalePoints.map((p) => p.unitCost)) * 0.85;
  const maxScalePrice = Math.max(...scalePoints.map((p) => p.unitPrice), 10) * 1.08;

  const activeQuality =
    qualityComparisons.find((q) => q.id === hoveredQualityId) ??
    qualityComparisons.find((q) => q.id === quote.quality.id) ??
    qualityComparisons[0];

  const activeScale =
    hoveredScaleIdx !== null
      ? scalePoints[hoveredScaleIdx]
      : scalePoints.find((p) => p.qty === quote.quantity) ?? scalePoints[3];

  return (
    <div className="space-y-6">
      {/* Chart 1: Unit Price Composition */}
      <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Composição do Preço de Venda Unitário
            </h3>
            <p className="mt-0.5 text-xs text-zinc-400">
              Proporção real de custos e lucro dentro de {formatBRL(quote.finalUnitPrice)} por camiseta
            </p>
          </div>
          <span className="font-mono-num text-sm font-semibold text-[#E9C964]">
            Margem efetiva: {formatPercent(quote.effectiveMarginPercent)}
          </span>
        </div>

        {/* Stacked Bar */}
        <div className="mt-4 h-7 w-full overflow-hidden rounded-lg border border-white/10 bg-[#09090B] flex">
          {compositionSegments.map((seg) => (
            <div
              key={seg.label}
              style={{
                width: `${Math.max(0, Math.min(100, seg.pct))}%`,
                backgroundColor: seg.color,
              }}
              className="h-full transition-all duration-200 first:rounded-l-md last:rounded-r-md"
              title={`${seg.label}: ${formatBRL(seg.value)} (${formatPercent(seg.pct)})`}
            />
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {compositionSegments.map((seg) => (
            <div
              key={seg.label}
              className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2.5"
            >
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="truncate">{seg.label}</span>
              </div>
              <div className="font-mono-num mt-1 text-sm font-semibold text-white">
                {formatBRL(seg.value)}
              </div>
              <div className="font-mono-num text-[11px] text-zinc-400">
                {formatPercent(seg.pct)} do preço
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Chart 2: Quality Comparison Bar Chart */}
        <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Custo × Venda × Lucro por Qualidade
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Comparação direta com as mesmas estampas e quantidade ({quote.quantity} un.)
              </p>
            </div>
            {activeQuality && (
              <div className="text-right">
                <div className="text-xs font-medium text-[#E9C964]">
                  {activeQuality.name}
                </div>
                <div className="font-mono-num text-[11px] text-zinc-300">
                  Venda {formatBRL(activeQuality.price)} · Lucro {formatBRL(activeQuality.profit)}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4">
            <svg viewBox="0 0 460 220" className="w-full" role="img" aria-label="Comparativo financeiro por qualidade de camiseta">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = 175 - ratio * 145;
                const val = maxQualityPrice * ratio;
                return (
                  <g key={idx}>
                    <line
                      x1="48"
                      y1={y}
                      x2="444"
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeWidth="1"
                    />
                    <text
                      x="42"
                      y={y + 3}
                      textAnchor="end"
                      fill="#71717A"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      R${Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {qualityComparisons.map((item, idx) => {
                const groupWidth = 396 / qualityComparisons.length;
                const baseX = 48 + idx * groupWidth + groupWidth * 0.18;
                const barW = 18;
                const costH = (item.cost / maxQualityPrice) * 145;
                const priceH = (item.price / maxQualityPrice) * 145;
                const profitH = (Math.max(0, item.profit) / maxQualityPrice) * 145;
                const isSelected = item.id === quote.quality.id;

                return (
                  <g
                    key={item.id}
                    onMouseEnter={() => setHoveredQualityId(item.id)}
                    onMouseLeave={() => setHoveredQualityId(null)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <rect
                        x={baseX - 8}
                        y={22}
                        width={barW * 3 + 22}
                        height={160}
                        rx="6"
                        fill="rgba(212,175,55,0.06)"
                        stroke="rgba(212,175,55,0.22)"
                        strokeWidth="1"
                      />
                    )}
                    {/* Cost bar */}
                    <rect
                      x={baseX}
                      y={175 - costH}
                      width={barW}
                      height={Math.max(2, costH)}
                      fill="#52525B"
                      rx="2"
                    />
                    {/* Price bar */}
                    <rect
                      x={baseX + barW + 3}
                      y={175 - priceH}
                      width={barW}
                      height={Math.max(2, priceH)}
                      fill="#F4F4F5"
                      rx="2"
                    />
                    {/* Profit bar */}
                    <rect
                      x={baseX + (barW + 3) * 2}
                      y={175 - profitH}
                      width={barW}
                      height={Math.max(2, profitH)}
                      fill="#D4AF37"
                      rx="2"
                    />
                    <text
                      x={baseX + barW * 1.5 + 3}
                      y={196}
                      textAnchor="middle"
                      fill={isSelected ? '#E9C964' : '#D4D4D8'}
                      fontSize="10"
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {item.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-5 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#52525B]" />
                Custo Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#F4F4F5]" />
                Preço de Venda
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#D4AF37]" />
                Lucro Unitário
              </span>
            </div>
          </div>
        </section>

        {/* Chart 3: Scale & Roll Nesting Efficiency Curve */}
        <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Escala do Pedido e Economia DTF (1 a 100 un.)
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Impacto do aproveitamento real do rolo no custo e preço unitário
              </p>
            </div>
            {activeScale && (
              <div className="text-right">
                <div className="font-mono-num text-xs font-medium text-[#E9C964]">
                  {activeScale.qty} un. · Rolo {formatPercent(activeScale.utilization, 0)}
                </div>
                <div className="font-mono-num text-[11px] text-zinc-300">
                  DTF {formatBRL(activeScale.dtfPerUnit)}/un · Venda {formatBRL(activeScale.unitPrice)}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4">
            {(() => {
              const w = 460;
              const h = 220;
              const padL = 52;
              const padR = 18;
              const padT = 20;
              const padB = 36;
              const plotW = w - padL - padR;
              const plotH = h - padT - padB;
              const range = Math.max(1, maxScalePrice - minScalePrice);

              const getX = (i: number) =>
                padL + (i / (scalePoints.length - 1)) * plotW;
              const getY = (val: number) =>
                padT + plotH - ((val - minScalePrice) / range) * plotH;

              const pricePath = scalePoints
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.unitPrice)}`)
                .join(' ');
              const costPath = scalePoints
                .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.unitCost)}`)
                .join(' ');
              const areaPath = `${pricePath} L ${getX(scalePoints.length - 1)} ${padT + plotH} L ${getX(0)} ${padT + plotH} Z`;

              return (
                <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Curva de preço e custo por quantidade">
                  <defs>
                    <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.26" />
                      <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {[0, 0.33, 0.66, 1].map((ratio, idx) => {
                    const y = padT + plotH - ratio * plotH;
                    const val = minScalePrice + ratio * range;
                    return (
                      <g key={idx}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={w - padR}
                          y2={y}
                          stroke="rgba(255,255,255,0.07)"
                        />
                        <text
                          x={padL - 6}
                          y={y + 3}
                          textAnchor="end"
                          fill="#71717A"
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          R${val.toFixed(0)}
                        </text>
                      </g>
                    );
                  })}

                  <path d={areaPath} fill="url(#goldArea)" />
                  <path d={pricePath} fill="none" stroke="#D4AF37" strokeWidth="2.2" />
                  <path
                    d={costPath}
                    fill="none"
                    stroke="#A1A1AA"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  {scalePoints.map((p, i) => {
                    const cx = getX(i);
                    const py = getY(p.unitPrice);
                    const cy = getY(p.unitCost);
                    const isHovered = hoveredScaleIdx === i;

                    return (
                      <g
                        key={p.qty}
                        onMouseEnter={() => setHoveredScaleIdx(i)}
                        onMouseLeave={() => setHoveredScaleIdx(null)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={cx - 18}
                          y={padT}
                          width={36}
                          height={plotH + 20}
                          fill="transparent"
                        />
                        {isHovered && (
                          <line
                            x1={cx}
                            y1={padT}
                            x2={cx}
                            y2={padT + plotH}
                            stroke="rgba(212,175,55,0.4)"
                            strokeWidth="1"
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={py}
                          r={isHovered ? 5 : 3.5}
                          fill="#D4AF37"
                          stroke="#09090B"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 4 : 2.8}
                          fill="#E4E4E7"
                          stroke="#09090B"
                          strokeWidth="1.2"
                        />
                        <text
                          x={cx}
                          y={h - 12}
                          textAnchor="middle"
                          fill={isHovered ? '#E9C964' : '#A1A1AA'}
                          fontSize="9"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {p.qty}x
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}

            <div className="mt-2 flex flex-wrap items-center justify-center gap-5 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#D4AF37]" />
                Preço de Venda Unitário
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-[#A1A1AA]" />
                Custo Total Unitário
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
