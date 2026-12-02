import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Eye, EyeOff, Ruler } from 'lucide-react';
import {
  AdminPricingConfig,
  ShirtSizeCode,
  SimulatorInput,
} from '../types/pricing';
import {
  calculateQuote,
  formatBRL,
  formatCm,
  formatPercent,
} from '../utils/calculator';

interface PriceTableProps {
  config: AdminPricingConfig;
  currentInput: SimulatorInput;
  showAdminFinancials: boolean;
  onToggleAdminFinancials: () => void;
  onSelectCombination: (qualityId: string, sizeCode: ShirtSizeCode) => void;
}

export const PriceTable: React.FC<PriceTableProps> = ({
  config,
  currentInput,
  showAdminFinancials,
  onToggleAdminFinancials,
  onSelectCombination,
}) => {
  const [basisMode, setBasisMode] = useState<'standard' | 'simulator'>('standard');
  const [tableQty, setTableQty] = useState<number>(1);

  const referenceInput: SimulatorInput = useMemo(() => {
    if (basisMode === 'simulator') {
      return {
        ...currentInput,
        quantity: tableQty,
        discountValue: 0,
      };
    }
    return {
      qualityId: config.qualities[0]?.id ?? '30-1',
      sizeCode: 'M',
      quantity: tableQty,
      front: {
        enabled: true,
        widthCm: config.defaultPrints.front.widthCm,
        heightCm: config.defaultPrints.front.heightCm,
      },
      back: {
        enabled: true,
        widthCm: config.defaultPrints.back.widthCm,
        heightCm: config.defaultPrints.back.heightCm,
      },
      customName: { enabled: false, widthCm: config.defaultPrints.customName.widthCm, heightCm: config.defaultPrints.customName.heightCm },
      customNumber: { enabled: false, widthCm: config.defaultPrints.customNumber.widthCm, heightCm: config.defaultPrints.customNumber.heightCm },
      sleeveLeft: { enabled: false, widthCm: config.defaultPrints.sleeve.widthCm, heightCm: config.defaultPrints.sleeve.heightCm },
      sleeveRight: { enabled: false, widthCm: config.defaultPrints.sleeve.widthCm, heightCm: config.defaultPrints.sleeve.heightCm },
      discountType: 'percent',
      discountValue: 0,
    };
  }, [basisMode, config, currentInput, tableQty]);

  const matrix = useMemo(() => {
    return config.qualities.map((quality) => {
      const cells = config.sizes.map((size) => {
        const quote = calculateQuote(
          {
            ...referenceInput,
            qualityId: quality.id,
            sizeCode: size.code,
          },
          config
        );
        return {
          size,
          quote,
        };
      });
      return {
        quality,
        cells,
      };
    });
  }, [config, referenceInput]);

  const sampleQuote = matrix[0]?.cells[0]?.quote;

  return (
    <div className="space-y-6">
      {/* Header & Basis Controls */}
      <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Tabela Automática de Preços CONECTA 5.0
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Preços calculados em tempo real a partir dos custos cadastrados, consumo real do rolo DTF e margem de{' '}
              <span className="font-mono-num font-semibold text-[#E9C964]">
                {formatPercent(config.profitMarginPercent, 0)}
              </span>{' '}
              (divisor{' '}
              <span className="font-mono-num text-zinc-200">
                {(1 - config.profitMarginPercent / 100).toFixed(2).replace('.', ',')}
              </span>
              ).
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleAdminFinancials}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#D4AF37]/50 whitespace-nowrap shrink-0"
          >
            {showAdminFinancials ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#D4AF37]" />
                Ocultar Custo e Lucro
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-[#D4AF37]" />
                Exibir Custo, Lucro e Margem
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          {/* Basis toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400">Base de estampa:</span>
            <div className="flex rounded-lg border border-white/10 bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setBasisMode('standard')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  basisMode === 'standard'
                    ? 'bg-[#D4AF37] text-[#09090B]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Padrão (Frente {config.defaultPrints.front.widthCm}×{config.defaultPrints.front.heightCm} + Costas {config.defaultPrints.back.widthCm}×{config.defaultPrints.back.heightCm})
              </button>
              <button
                type="button"
                onClick={() => setBasisMode('simulator')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  basisMode === 'simulator'
                    ? 'bg-[#D4AF37] text-[#09090B]'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                Estampas Atuais do Simulador
              </button>
            </div>
          </div>

          {/* Quantity scale selector for table */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Lote de referência:</span>
            <div className="flex rounded-lg border border-white/10 bg-[#09090B] p-1">
              {[1, 5, 10, 25, 50].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setTableQty(qty)}
                  className={`font-mono-num rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    tableQty === qty
                      ? 'bg-white/15 text-[#E9C964]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {qty} un
                </button>
              ))}
            </div>
          </div>
        </div>

        {sampleQuote && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border border-white/8 bg-[#09090B] px-4 py-2.5 text-xs text-zinc-400">
            <span>
              DTF por peça: <strong className="font-mono-num text-white">{formatBRL(sampleQuote.dtfCostPerUnit)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Consumo no rolo: <strong className="font-mono-num text-white">{formatCm(sampleQuote.packing.rollLengthPerUnitCm)}/un</strong> ({formatPercent(sampleQuote.packing.utilizationPercent)} aproveitamento)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Operacional + Adic.: <strong className="font-mono-num text-white">{formatBRL(sampleQuote.operationalTotalPerUnit)}</strong>
            </span>
          </div>
        )}
      </section>

      {/* Desktop 4x4 Price Matrix */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#111114]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-white/10 bg-[#09090B]">
                <th className="px-5 py-4 text-xs font-semibold text-zinc-300">
                  Qualidade / Malha
                </th>
                {config.sizes.map((s) => (
                  <th
                    key={s.code}
                    className="px-4 py-4 text-right text-xs font-semibold text-white"
                  >
                    <div>Tamanho {s.code}</div>
                    <div className="font-mono-num text-[11px] font-normal text-zinc-400">
                      {s.widthCm} × {s.heightCm} cm
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {matrix.map(({ quality, cells }) => (
                <tr
                  key={quality.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4 align-top">
                    <div className="font-display text-sm font-bold text-white">
                      {quality.name}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-400">
                      {quality.description}
                    </div>
                    {showAdminFinancials && (
                      <div className="font-mono-num mt-1.5 text-xs text-[#E9C964]">
                        Custo base da peça: {formatBRL(quality.baseCost)}
                      </div>
                    )}
                  </td>

                  {cells.map(({ size, quote }) => (
                    <td key={size.code} className="px-4 py-4 text-right align-top">
                      <button
                        type="button"
                        onClick={() => onSelectCombination(quality.id, size.code)}
                        className="group w-full rounded-lg border border-white/8 bg-[#09090B] p-3 text-right transition-all hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/8"
                        title={`Simular ${quality.name} tamanho ${size.code}`}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          <span className="font-mono-num text-base font-bold text-white group-hover:text-[#E9C964]">
                            {formatBRL(quote.tableUnitPrice)}
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-colors group-hover:text-[#D4AF37]" />
                        </div>

                        {showAdminFinancials ? (
                          <div className="mt-2 space-y-0.5 border-t border-white/8 pt-2 text-[11px]">
                            <div className="flex justify-between gap-2 text-zinc-400">
                              <span>Custo:</span>
                              <span className="font-mono-num text-zinc-200">
                                {formatBRL(quote.totalUnitCost)}
                              </span>
                            </div>
                            <div className="flex justify-between gap-2 text-zinc-400">
                              <span>Lucro:</span>
                              <span className="font-mono-num text-[#E9C964]">
                                {formatBRL(quote.profitPerUnit)}
                              </span>
                            </div>
                            <div className="flex justify-between gap-2 text-zinc-400">
                              <span>Margem:</span>
                              <span className="font-mono-num text-zinc-200">
                                {formatPercent(quote.effectiveMarginPercent)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1 text-[11px] text-zinc-500">
                            Clique para simular
                          </div>
                        )}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Size Reference Strip */}
      <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Ruler className="h-4 w-4 text-[#D4AF37]" />
          Grade Oficial de Tamanhos Cadastrados
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {config.sizes.map((s) => (
            <div
              key={s.code}
              className="rounded-lg border border-white/8 bg-[#09090B] px-4 py-3"
            >
              <div className="font-display text-base font-bold text-[#E9C964]">
                Tamanho {s.code}
              </div>
              <div className="font-mono-num mt-1 text-xs text-zinc-300">
                Largura: {s.widthCm} cm
              </div>
              <div className="font-mono-num text-xs text-zinc-300">
                Altura: {s.heightCm} cm
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
