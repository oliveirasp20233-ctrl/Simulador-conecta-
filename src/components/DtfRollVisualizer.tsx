import React, { useState } from 'react';
import { AlertTriangle, Layers, Shirt } from 'lucide-react';
import {
  PrintPieceKind,
  QuoteBreakdown,
  SimulatorInput,
} from '../types/pricing';
import { formatBRL, formatCm, formatPercent } from '../utils/calculator';

interface DtfRollVisualizerProps {
  input: SimulatorInput;
  quote: QuoteBreakdown;
}

const KIND_STYLES: Record<
  PrintPieceKind,
  { fill: string; stroke: string; text: string; name: string }
> = {
  front: {
    fill: 'rgba(212, 175, 55, 0.24)',
    stroke: '#D4AF37',
    text: '#F7E49C',
    name: 'Frente',
  },
  back: {
    fill: 'rgba(255, 255, 255, 0.14)',
    stroke: '#E4E4E7',
    text: '#FFFFFF',
    name: 'Costas',
  },
  customName: {
    fill: 'rgba(234, 179, 8, 0.22)',
    stroke: '#EAB308',
    text: '#FEF08A',
    name: 'Nome',
  },
  customNumber: {
    fill: 'rgba(217, 119, 6, 0.24)',
    stroke: '#F59E0B',
    text: '#FDE68A',
    name: 'Número',
  },
  sleeveLeft: {
    fill: 'rgba(161, 161, 170, 0.22)',
    stroke: '#A1A1AA',
    text: '#F4F4F5',
    name: 'Manga Esq.',
  },
  sleeveRight: {
    fill: 'rgba(180, 142, 48, 0.26)',
    stroke: '#C99E32',
    text: '#FDE68A',
    name: 'Manga Dir.',
  },
};

export const DtfRollVisualizer: React.FC<DtfRollVisualizerProps> = ({
  input,
  quote,
}) => {
  const [viewMode, setViewMode] = useState<'roll' | 'shirt'>('roll');
  const [shirtSide, setShirtSide] = useState<'front' | 'back'>('front');

  const { packing, size } = quote;
  const rollW = packing.rollWidthCm;
  const maxRenderLength = Math.min(
    Math.max(packing.rollLengthUsedCm, 40),
    260
  );

  // Filter packed rects that start within the visible window
  const simMaxY =
    packing.packedRects.length > 0
      ? Math.max(...packing.packedRects.map((r) => r.y + r.height))
      : 0;
  const displayWindowH = Math.min(Math.max(simMaxY, 35), 220);
  const visibleRects = packing.packedRects.filter((r) => r.y < displayWindowH);
  const isTruncated =
    packing.rollLengthUsedCm > displayWindowH + 0.5 || quote.quantity > 250;

  // SVG dimensions for Roll View
  const svgW = 460;
  const padX = 36;
  const padY = 26;
  const drawW = svgW - padX * 2;
  const scale = drawW / rollW;
  const drawH = Math.max(150, displayWindowH * scale);
  const svgH = drawH + padY * 2;

  return (
    <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
        <div>
          <h3 className="font-display text-base font-semibold text-white">
            Aproveitamento Real do Rolo DTF e Proporção
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Rolo {formatCm(rollW, 0)} de largura · {packing.piecesPerUnit} estampas/peça ·{' '}
            {packing.totalPiecesCount} recortes no pedido
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#09090B] p-1">
          <button
            type="button"
            onClick={() => setViewMode('roll')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              viewMode === 'roll'
                ? 'bg-[#D4AF37] text-[#09090B]'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Rolo DTF ({formatCm(rollW, 0)})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('shirt')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              viewMode === 'shirt'
                ? 'bg-[#D4AF37] text-[#09090B]'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <Shirt className="h-3.5 w-3.5" />
            Molde {size.code} ({size.widthCm}×{size.heightCm})
          </button>
        </div>
      </div>

      {packing.overflowPieces.length > 0 && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            {packing.overflowPieces.map((msg, idx) => (
              <p key={idx}>{msg}</p>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'roll' ? (
        <div className="mt-4 space-y-4">
          {/* Metrics Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2.5">
              <div className="text-[11px] text-zinc-400">Aproveitamento</div>
              <div className="font-mono-num mt-0.5 text-base font-semibold text-[#E9C964]">
                {formatPercent(packing.utilizationPercent)}
              </div>
            </div>
            <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2.5">
              <div className="text-[11px] text-zinc-400">Consumo Total</div>
              <div className="font-mono-num mt-0.5 text-base font-semibold text-white">
                {packing.rollLengthUsedMeters.toFixed(2).replace('.', ',')} m
              </div>
            </div>
            <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2.5">
              <div className="text-[11px] text-zinc-400">Consumo / Camiseta</div>
              <div className="font-mono-num mt-0.5 text-base font-semibold text-white">
                {formatCm(packing.rollLengthPerUnitCm)}
              </div>
            </div>
            <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2.5">
              <div className="text-[11px] text-zinc-400">Valor DTF / Metro</div>
              <div className="font-mono-num mt-0.5 text-base font-semibold text-zinc-200">
                {formatBRL(packing.linearCostPerMeter)}
              </div>
            </div>
          </div>

          {/* 2D Roll Nesting Map */}
          {packing.totalPiecesCount === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-white/15 bg-[#09090B] text-sm text-zinc-400">
              Nenhuma estampa selecionada. Ative Frente, Costas ou Adicionais para visualizar o encaixe no rolo.
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-white/10 bg-[#09090B] p-3">
              <div className="max-h-[340px] overflow-y-auto pr-1">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="mx-auto block w-full max-w-[460px]"
                  role="img"
                  aria-label="Mapa de aproveitamento do rolo DTF"
                >
                  <defs>
                    <pattern
                      id="dtfGrid"
                      width={10 * scale}
                      height={10 * scale}
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d={`M ${10 * scale} 0 L 0 0 0 ${10 * scale}`}
                        fill="none"
                        stroke="rgba(255,255,255,0.05)"
                        strokeWidth="0.7"
                      />
                    </pattern>
                  </defs>

                  {/* Width ruler top */}
                  <line
                    x1={padX}
                    y1={14}
                    x2={padX + drawW}
                    y2={14}
                    stroke="#D4AF37"
                    strokeWidth="1"
                  />
                  <line x1={padX} y1={10} x2={padX} y2={18} stroke="#D4AF37" strokeWidth="1" />
                  <line
                    x1={padX + drawW}
                    y1={10}
                    x2={padX + drawW}
                    y2={18}
                    stroke="#D4AF37"
                    strokeWidth="1"
                  />
                  <text
                    x={padX + drawW / 2}
                    y={10}
                    textAnchor="middle"
                    fill="#E9C964"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Largura do Rolo: {rollW} cm
                  </text>

                  {/* Roll Film Surface */}
                  <rect
                    x={padX}
                    y={padY}
                    width={drawW}
                    height={drawH}
                    fill="url(#dtfGrid)"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1.2"
                    rx="2"
                  />

                  {/* Length ruler left */}
                  <text
                    x={padX - 6}
                    y={padY + 12}
                    textAnchor="end"
                    fill="#71717A"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    0
                  </text>
                  <text
                    x={padX - 6}
                    y={padY + Math.min(drawH, maxRenderLength * scale) - 2}
                    textAnchor="end"
                    fill="#A1A1AA"
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {Math.round(displayWindowH)}cm
                  </text>

                  {/* Packed Print Rectangles */}
                  {visibleRects.map((rect) => {
                    const style = KIND_STYLES[rect.kind];
                    const rx = padX + rect.x * scale;
                    const ry = padY + rect.y * scale;
                    const rw = Math.min(rect.width * scale, drawW - rect.x * scale);
                    const rh = rect.height * scale;
                    const canShowLabel = rw > 38 && rh > 22;
                    const canShowDim = rw > 54 && rh > 34;

                    return (
                      <g key={rect.id}>
                        <rect
                          x={rx + 0.5}
                          y={ry + 0.5}
                          width={Math.max(2, rw - 1)}
                          height={Math.max(2, rh - 1)}
                          fill={style.fill}
                          stroke={style.stroke}
                          strokeWidth="1"
                          rx="1.5"
                        />
                        {canShowLabel && (
                          <text
                            x={rx + rw / 2}
                            y={ry + rh / 2 + (canShowDim ? -3 : 3)}
                            textAnchor="middle"
                            fill={style.text}
                            fontSize="9"
                            fontWeight="600"
                            fontFamily="DM Sans, sans-serif"
                          >
                            {style.name}
                            {rect.rotated ? ' ↻' : ''}
                          </text>
                        )}
                        {canShowDim && (
                          <text
                            x={rx + rw / 2}
                            y={ry + rh / 2 + 9}
                            textAnchor="middle"
                            fill="rgba(255,255,255,0.75)"
                            fontSize="8"
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {Math.round(rect.width)}×{Math.round(rect.height)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-[11px] text-zinc-400">
                <div className="flex flex-wrap items-center gap-3">
                  {(Object.keys(KIND_STYLES) as PrintPieceKind[]).map((k) => {
                    const active = visibleRects.some((r) => r.kind === k);
                    if (!active) return null;
                    return (
                      <span key={k} className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs border"
                          style={{
                            backgroundColor: KIND_STYLES[k].fill,
                            borderColor: KIND_STYLES[k].stroke,
                          }}
                        />
                        <span className="text-zinc-300">{KIND_STYLES[k].name}</span>
                      </span>
                    );
                  })}
                  <span className="text-zinc-500">↻ = rotação 90° otimizada</span>
                </div>

                {isTruncated && (
                  <span className="font-mono-num text-[#E9C964]">
                    Exibindo trecho inicial · Total real: {packing.rollLengthUsedMeters.toFixed(2).replace('.', ',')} m
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Shirt Dimension Proportion View */
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">
              Grade {quote.quality.name} · Tamanho {size.code} ({size.widthCm} cm largura × {size.heightCm} cm altura)
            </span>
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setShirtSide('front')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  shirtSide === 'front'
                    ? 'bg-white/12 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Frente
              </button>
              <button
                type="button"
                onClick={() => setShirtSide('back')}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  shirtSide === 'back'
                    ? 'bg-white/12 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Costas
              </button>
            </div>
          </div>

          <div className="flex justify-center rounded-lg border border-white/10 bg-[#09090B] p-4">
            {(() => {
              // Scale shirt torso in cm to SVG coordinates
              const pxPerCm = 3.3;
              const bodyW = size.widthCm * pxPerCm;
              const bodyH = size.heightCm * pxPerCm;
              const cx = 180;
              const topY = 30;
              const shoulderDrop = 16;
              const sleeveSpan = 38;
              const sleeveH = 48;

              const leftX = cx - bodyW / 2;
              const rightX = cx + bodyW / 2;

              const shirtPath = `
                M ${cx - 26} ${topY}
                Q ${cx} ${topY + (shirtSide === 'front' ? 18 : 8)} ${cx + 26} ${topY}
                L ${rightX} ${topY + shoulderDrop}
                L ${rightX + sleeveSpan} ${topY + shoulderDrop + 24}
                L ${rightX + sleeveSpan - 14} ${topY + shoulderDrop + sleeveH}
                L ${rightX} ${topY + shoulderDrop + 38}
                L ${rightX} ${topY + bodyH}
                L ${leftX} ${topY + bodyH}
                L ${leftX} ${topY + shoulderDrop + 38}
                L ${leftX - sleeveSpan + 14} ${topY + shoulderDrop + sleeveH}
                L ${leftX - sleeveSpan} ${topY + shoulderDrop + 24}
                L ${leftX} ${topY + shoulderDrop}
                Z
              `;

              const mainPrint = shirtSide === 'front' ? input.front : input.back;
              const mainW = mainPrint.widthCm * pxPerCm;
              const mainH = mainPrint.heightCm * pxPerCm;

              return (
                <svg viewBox="0 0 360 300" className="w-full max-w-[360px]">
                  <path
                    d={shirtPath}
                    fill="#16161B"
                    stroke="rgba(255,255,255,0.28)"
                    strokeWidth="1.5"
                  />

                  {/* Body width dimension line */}
                  <line
                    x1={leftX}
                    y1={topY + bodyH + 14}
                    x2={rightX}
                    y2={topY + bodyH + 14}
                    stroke="#D4AF37"
                    strokeWidth="1"
                  />
                  <text
                    x={cx}
                    y={topY + bodyH + 26}
                    textAnchor="middle"
                    fill="#E9C964"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Largura {size.widthCm} cm · Altura {size.heightCm} cm
                  </text>

                  {/* Main Front/Back print */}
                  {mainPrint.enabled && (
                    <g>
                      <rect
                        x={cx - mainW / 2}
                        y={topY + 46}
                        width={mainW}
                        height={mainH}
                        fill="rgba(212,175,55,0.18)"
                        stroke="#D4AF37"
                        strokeWidth="1.2"
                        strokeDasharray="4 2"
                      />
                      <text
                        x={cx}
                        y={topY + 46 + mainH / 2 - 2}
                        textAnchor="middle"
                        fill="#F7E49C"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {shirtSide === 'front' ? 'Estampa Frontal' : 'Estampa Traseira'}
                      </text>
                      <text
                        x={cx}
                        y={topY + 46 + mainH / 2 + 11}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {mainPrint.widthCm} × {mainPrint.heightCm} cm
                      </text>
                    </g>
                  )}

                  {/* Custom Name & Number on Back */}
                  {shirtSide === 'back' && input.customName.enabled && (
                    <g>
                      <rect
                        x={cx - (input.customName.widthCm * pxPerCm) / 2}
                        y={topY + 20}
                        width={input.customName.widthCm * pxPerCm}
                        height={input.customName.heightCm * pxPerCm}
                        fill="rgba(234,179,8,0.22)"
                        stroke="#EAB308"
                        strokeWidth="1"
                      />
                      <text
                        x={cx}
                        y={topY + 20 + (input.customName.heightCm * pxPerCm) / 2 + 3}
                        textAnchor="middle"
                        fill="#FEF08A"
                        fontSize="8"
                        fontWeight="700"
                      >
                        {input.customNameText || 'NOME'} ({input.customName.widthCm}×{input.customName.heightCm})
                      </text>
                    </g>
                  )}

                  {shirtSide === 'back' && input.customNumber.enabled && (
                    <g>
                      <rect
                        x={cx - (input.customNumber.widthCm * pxPerCm) / 2}
                        y={topY + (input.customName.enabled ? 50 : 34)}
                        width={input.customNumber.widthCm * pxPerCm}
                        height={input.customNumber.heightCm * pxPerCm}
                        fill="rgba(245,158,11,0.2)"
                        stroke="#F59E0B"
                        strokeWidth="1"
                      />
                      <text
                        x={cx}
                        y={
                          topY +
                          (input.customName.enabled ? 50 : 34) +
                          (input.customNumber.heightCm * pxPerCm) / 2 +
                          4
                        }
                        textAnchor="middle"
                        fill="#FDE68A"
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {input.customNumberText || '10'}
                      </text>
                    </g>
                  )}

                  {/* Sleeves indicator */}
                  {(input.sleeveLeft.enabled || input.sleeveRight.enabled) && (
                    <text
                      x={cx}
                      y={18}
                      textAnchor="middle"
                      fill="#A1A1AA"
                      fontSize="9"
                    >
                      Mangas ativas:{' '}
                      {input.sleeveLeft.enabled ? `Esq (${input.sleeveLeft.widthCm}×${input.sleeveLeft.heightCm})` : ''}
                      {input.sleeveLeft.enabled && input.sleeveRight.enabled ? ' · ' : ''}
                      {input.sleeveRight.enabled ? `Dir (${input.sleeveRight.widthCm}×${input.sleeveRight.heightCm})` : ''}
                    </text>
                  )}
                </svg>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
};
