import React, { useState } from 'react';
import { Calculator, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { AdminPricingConfig, LossApplyMode } from '../types/pricing';
import { formatBRL, formatPercent } from '../utils/calculator';

interface AdminPanelProps {
  config: AdminPricingConfig;
  onChangeConfig: (updater: (prev: AdminPricingConfig) => AdminPricingConfig) => void;
  onResetDefaults: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onChangeConfig,
  onResetDefaults,
}) => {
  const [testCost, setTestCost] = useState<number>(50);
  const [resetSuccess, setResetSuccess] = useState(false);

  const safeMargin = Math.min(95, Math.max(0, config.profitMarginPercent));
  const divisor = 1 - safeMargin / 100;
  const exampleSalePrice = testCost / divisor;
  const exampleProfit = exampleSalePrice - testCost;

  const linearCostPerMeter =
    config.dtfPurchaseCost / Math.max(0.1, config.dtfPurchaseLengthMeters);
  const linearCostPerCm = linearCostPerMeter / 100;
  const areaCm2 =
    config.dtfRollWidthCm * config.dtfPurchaseLengthMeters * 100;

  const handleReset = () => {
    onResetDefaults();
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111114] p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10">
            <ShieldCheck className="h-5 w-5 text-[#D4AF37]" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Controle Administrativo de Custos e Margem
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Toda alteração aqui atualiza instantaneamente o Simulador, a Tabela Automática de Preços e os Gráficos Financeiros.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#09090B] px-3.5 py-2 text-xs font-semibold text-[#E9C964] transition-colors hover:bg-[#D4AF37]/10 whitespace-nowrap shrink-0"
        >
          {resetSuccess ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              Padrões Restaurados
            </>
          ) : (
            <>
              <RotateCcw className="h-4 w-4" />
              Restaurar Padrões CONECTA 5.0
            </>
          )}
        </button>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Custos das Camisetas */}
        <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
          <h3 className="font-display border-b border-white/8 pb-3 text-base font-semibold text-white">
            1. Cadastro de Camisetas (Custo Unitário)
          </h3>
          <div className="mt-4 space-y-3">
            {config.qualities.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/8 bg-[#09090B] p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-white">{q.name}</div>
                  <div className="truncate text-xs text-zinc-400">
                    {q.description}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">R$</span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    aria-label={`Custo da camiseta ${q.name}`}
                    value={q.baseCost}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      onChangeConfig((prev) => ({
                        ...prev,
                        qualities: prev.qualities.map((item) =>
                          item.id === q.id ? { ...item, baseCost: val } : item
                        ),
                      }));
                    }}
                    className="font-mono-num h-9 w-28 rounded-md border border-white/15 bg-[#111114] px-3 text-right text-sm font-semibold text-[#E9C964] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Tamanhos */}
          <h4 className="font-display mt-6 border-b border-white/8 pb-2.5 text-sm font-semibold text-white">
            Medidas dos Tamanhos Disponíveis (cm)
          </h4>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {config.sizes.map((s) => (
              <div
                key={s.code}
                className="rounded-lg border border-white/8 bg-[#09090B] p-3"
              >
                <div className="font-display text-xs font-bold text-[#E9C964]">
                  Tamanho {s.code}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-zinc-400">Larg. (cm)</label>
                    <input
                      type="number"
                      min={20}
                      max={120}
                      value={s.widthCm}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 0);
                        onChangeConfig((prev) => ({
                          ...prev,
                          sizes: prev.sizes.map((sz) =>
                            sz.code === s.code ? { ...sz, widthCm: val } : sz
                          ),
                        }));
                      }}
                      className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-zinc-400">Alt. (cm)</label>
                    <input
                      type="number"
                      min={20}
                      max={130}
                      value={s.heightCm}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 0);
                        onChangeConfig((prev) => ({
                          ...prev,
                          sizes: prev.sizes.map((sz) =>
                            sz.code === s.code ? { ...sz, heightCm: val } : sz
                          ),
                        }));
                      }}
                      className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. DTF, Operacional e Perdas */}
        <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
          <h3 className="font-display border-b border-white/8 pb-3 text-base font-semibold text-white">
            2. Parâmetros de DTF, Operacional e Perdas
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Custo do Material DTF (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={config.dtfPurchaseCost}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    dtfPurchaseCost: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Comprimento Comprado (metros)
              </label>
              <input
                type="number"
                min={0.1}
                step={0.5}
                value={config.dtfPurchaseLengthMeters}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    dtfPurchaseLengthMeters: Math.max(
                      0.1,
                      Number(e.target.value) || 0.1
                    ),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Largura Útil do Rolo DTF (cm)
              </label>
              <input
                type="number"
                min={10}
                max={200}
                step={1}
                value={config.dtfRollWidthCm}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    dtfRollWidthCm: Math.max(10, Number(e.target.value) || 10),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Reserva Operacional / Camiseta (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={config.operationalReservePerUnit}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    operationalReservePerUnit: Math.max(
                      0,
                      Number(e.target.value) || 0
                    ),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Percentual de Perdas (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step={1}
                value={config.lossReservePercent}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    lossReservePercent: Math.min(
                      100,
                      Math.max(0, Number(e.target.value) || 0)
                    ),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Margem de Corte entre Estampas (cm)
              </label>
              <input
                type="number"
                min={0}
                max={5}
                step={0.5}
                value={config.printSpacingCm}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    printSpacingCm: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs font-medium text-zinc-300">
              Incidência da Reserva de Perdas
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#09090B] p-1">
              {(
                [
                  { id: 'dtf', label: 'Sobre Consumo DTF (Padrão)' },
                  { id: 'production', label: 'Sobre Custo Direto Total' },
                ] as Array<{ id: LossApplyMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeConfig((prev) => ({ ...prev, lossApplyMode: opt.id }))
                  }
                  className={`rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                    config.lossApplyMode === opt.id
                      ? 'bg-[#D4AF37] text-[#09090B]'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live DTF unit cost readout */}
          <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-lg border border-white/8 bg-[#09090B] p-3">
            <div>
              <div className="text-[11px] text-zinc-400">Custo / Metro</div>
              <div className="font-mono-num mt-0.5 text-sm font-semibold text-[#E9C964]">
                {formatBRL(linearCostPerMeter)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Custo / cm linear</div>
              <div className="font-mono-num mt-0.5 text-sm font-semibold text-white">
                {formatBRL(linearCostPerCm)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-zinc-400">Área comprada</div>
              <div className="font-mono-num mt-0.5 text-sm font-semibold text-white">
                {areaCm2.toLocaleString('pt-BR')} cm²
              </div>
            </div>
          </div>
        </section>

        {/* 3. Margem de Lucro & Verificador de Fórmula */}
        <section className="rounded-xl border border-[#D4AF37]/35 bg-[#111114] p-5">
          <div className="flex items-center gap-2 border-b border-white/8 pb-3">
            <Calculator className="h-4 w-4 text-[#D4AF37]" />
            <h3 className="font-display text-base font-semibold text-white">
              3. Margem de Lucro Sobre Preço de Venda
            </h3>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-margin"
                className="text-xs font-medium text-zinc-300"
              >
                Margem de Lucro Padrão (%)
              </label>
              <span className="font-mono-num text-sm font-bold text-[#E9C964]">
                {formatPercent(safeMargin, 1)}
              </span>
            </div>

            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={80}
                step={1}
                value={safeMargin}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    profitMarginPercent: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#D4AF37]"
              />
              <input
                id="admin-margin"
                type="number"
                min={1}
                max={95}
                step={0.5}
                value={config.profitMarginPercent}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    profitMarginPercent: Math.min(
                      95,
                      Math.max(1, Number(e.target.value) || 1)
                    ),
                  }))
                }
                className="font-mono-num h-9 w-24 shrink-0 rounded-lg border border-white/15 bg-[#09090B] px-2.5 text-right text-sm font-bold text-[#E9C964] focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          {/* Mandatory Formula Verifier */}
          <div className="mt-5 rounded-lg border border-white/10 bg-[#09090B] p-4">
            <div className="text-xs font-semibold text-white">
              Fórmula Aplicada: PREÇO DE VENDA = CUSTO TOTAL / {divisor.toFixed(2).replace('.', ',')}
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Cálculo de margem real sobre o preço de venda (nunca acréscimo simples sobre o custo).
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/8 pt-3">
              <div>
                <label className="block text-[10px] text-zinc-400">
                  Simular Custo Total (R$)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={testCost}
                  onChange={(e) => setTestCost(Math.max(0, Number(e.target.value) || 0))}
                  className="font-mono-num mt-1 h-8 w-28 rounded border border-white/12 bg-[#111114] px-2.5 text-xs font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
              <div className="flex-1 grid grid-cols-3 gap-2 text-right">
                <div>
                  <div className="text-[10px] text-zinc-400">Preço de Venda</div>
                  <div className="font-mono-num text-sm font-bold text-white">
                    {formatBRL(exampleSalePrice)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400">Lucro</div>
                  <div className="font-mono-num text-sm font-bold text-[#E9C964]">
                    {formatBRL(exampleProfit)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400">Margem</div>
                  <div className="font-mono-num text-sm font-bold text-white">
                    {formatPercent(
                      exampleSalePrice > 0
                        ? (exampleProfit / exampleSalePrice) * 100
                        : 0,
                      1
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Valores dos Adicionais e Medidas Padrão */}
        <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
          <h3 className="font-display border-b border-white/8 pb-3 text-base font-semibold text-white">
            4. Valores dos Adicionais e Medidas Padrão
          </h3>
          <p className="mt-2 text-xs text-zinc-400">
            Taxa extra de aplicação/arte por peça (somada ao consumo real do DTF no rolo).
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Nome Personalizado (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={config.addonRates.customNameFee}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    addonRates: {
                      ...prev.addonRates,
                      customNameFee: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Número (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={config.addonRates.customNumberFee}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    addonRates: {
                      ...prev.addonRates,
                      customNumberFee: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Estampa por Manga (R$)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={config.addonRates.sleeveFee}
                onChange={(e) =>
                  onChangeConfig((prev) => ({
                    ...prev,
                    addonRates: {
                      ...prev.addonRates,
                      sleeveFee: Math.max(0, Number(e.target.value) || 0),
                    },
                  }))
                }
                className="font-mono-num mt-1.5 h-10 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <h4 className="font-display mt-5 border-b border-white/8 pb-2 text-sm font-semibold text-white">
            Medidas Padrão da Tabela Automática (Frente e Costas)
          </h4>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/8 bg-[#09090B] p-3">
              <div className="text-xs font-medium text-zinc-300">
                Frente Padrão (cm)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={config.defaultPrints.front.widthCm}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      defaultPrints: {
                        ...prev.defaultPrints,
                        front: {
                          ...prev.defaultPrints.front,
                          widthCm: Math.max(1, Number(e.target.value) || 1),
                        },
                      },
                    }))
                  }
                  className="font-mono-num h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={config.defaultPrints.front.heightCm}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      defaultPrints: {
                        ...prev.defaultPrints,
                        front: {
                          ...prev.defaultPrints.front,
                          heightCm: Math.max(1, Number(e.target.value) || 1),
                        },
                      },
                    }))
                  }
                  className="font-mono-num h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-lg border border-white/8 bg-[#09090B] p-3">
              <div className="text-xs font-medium text-zinc-300">
                Costas Padrão (cm)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={config.defaultPrints.back.widthCm}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      defaultPrints: {
                        ...prev.defaultPrints,
                        back: {
                          ...prev.defaultPrints.back,
                          widthCm: Math.max(1, Number(e.target.value) || 1),
                        },
                      },
                    }))
                  }
                  className="font-mono-num h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                />
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={config.defaultPrints.back.heightCm}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({
                      ...prev,
                      defaultPrints: {
                        ...prev.defaultPrints,
                        back: {
                          ...prev.defaultPrints.back,
                          heightCm: Math.max(1, Number(e.target.value) || 1),
                        },
                      },
                    }))
                  }
                  className="font-mono-num h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
