import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Save,
} from 'lucide-react';
import { PRINT_PRESETS } from '../constants/defaults';
import {
  AdminPricingConfig,
  PrintAreaConfig,
  QuoteBreakdown,
  ShirtSizeCode,
  SimulatorInput,
} from '../types/pricing';
import {
  buildWhatsAppSummary,
  buildWhatsAppUrl,
  formatBRL,
  formatCm,
  formatPercent,
  normalizeWhatsAppPhone,
} from '../utils/calculator';
import { DtfRollVisualizer } from './DtfRollVisualizer';

interface BudgetSimulatorProps {
  config: AdminPricingConfig;
  input: SimulatorInput;
  quote: QuoteBreakdown;
  showAdminFinancials: boolean;
  onToggleAdminFinancials: () => void;
  onChangeInput: (updater: (prev: SimulatorInput) => SimulatorInput) => void;
  onResetInput: () => void;
  onSaveQuote: () => void;
  onCopyWhatsApp: () => void;
  copiedWhatsApp: boolean;
}

export const BudgetSimulator: React.FC<BudgetSimulatorProps> = ({
  config,
  input,
  quote,
  showAdminFinancials,
  onToggleAdminFinancials,
  onChangeInput,
  onResetInput,
  onSaveQuote,
  onCopyWhatsApp,
  copiedWhatsApp,
}) => {
  const [showMessagePreview, setShowMessagePreview] = useState(false);

  const whatsappMessage = buildWhatsAppSummary(input, quote);
  const whatsappUrl = buildWhatsAppUrl(input.customerPhone, whatsappMessage);
  const normalizedPhone = normalizeWhatsAppPhone(input.customerPhone);

  const updatePrintArea = (
    key: 'front' | 'back' | 'customName' | 'customNumber' | 'sleeveLeft' | 'sleeveRight',
    patch: Partial<PrintAreaConfig>
  ) => {
    onChangeInput((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  };

  const applyPreset = (key: 'front' | 'back', widthCm: number, heightCm: number) => {
    updatePrintArea(key, { enabled: true, widthCm, heightCm });
  };

  const negativeMargin = quote.profitPerUnit < 0;
  const lowMargin = !negativeMargin && quote.effectiveMarginPercent < 20;

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111114] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
          <span className="font-medium text-white">
            {quote.quality.name} · Tam. {quote.size.code}
          </span>
          <span aria-hidden="true">·</span>
          <span>{quote.quantity} un.</span>
          <span aria-hidden="true">·</span>
          <span>{config.applicationMethod}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAdminFinancials}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#D4AF37]/50 hover:text-white whitespace-nowrap shrink-0"
          >
            {showAdminFinancials ? (
              <>
                <EyeOff className="h-3.5 w-3.5 text-[#D4AF37]" />
                Ocultar Custos e Lucro
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-[#D4AF37]" />
                Exibir Visão Admin
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetInput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar
          </button>
        </div>
      </div>

      {/* Main 12-col Split: Inputs Left (7) + Live Financial Summary Right (5) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Configuration Inputs */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Camiseta, Tamanho & Quantidade */}
          <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
            <div className="flex items-baseline justify-between gap-2 border-b border-white/8 pb-3">
              <h2 className="font-display text-base font-semibold text-white">
                1. Malha, Tamanho e Quantidade
              </h2>
              <span className="text-xs text-zinc-400">
                Base cadastrada no sistema
              </span>
            </div>

            {/* Quality Selection */}
            <div className="mt-4">
              <label className="block text-xs font-medium text-zinc-300">
                Qualidade da Camiseta
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {config.qualities.map((q) => {
                  const selected = q.id === input.qualityId;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() =>
                        onChangeInput((prev) => ({ ...prev, qualityId: q.id }))
                      }
                      className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left transition-all ${
                        selected
                          ? 'border-[#D4AF37] bg-[#D4AF37]/10'
                          : 'border-white/10 bg-[#09090B] hover:border-white/25'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="text-sm font-semibold text-white">
                          {q.name}
                        </div>
                        <div className="truncate text-xs text-zinc-400">
                          {q.description}
                        </div>
                      </div>
                      {showAdminFinancials && (
                        <div className="font-mono-num shrink-0 text-xs font-semibold text-[#E9C964]">
                          {formatBRL(q.baseCost)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size & Quantity Row */}
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Tamanho Disponível (L × A)
                </label>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {config.sizes.map((s) => {
                    const selected = s.code === input.sizeCode;
                    return (
                      <button
                        key={s.code}
                        type="button"
                        onClick={() =>
                          onChangeInput((prev) => ({
                            ...prev,
                            sizeCode: s.code as ShirtSizeCode,
                          }))
                        }
                        className={`rounded-lg border px-2 py-2.5 text-center transition-colors ${
                          selected
                            ? 'border-[#D4AF37] bg-[#D4AF37] text-[#09090B]'
                            : 'border-white/10 bg-[#09090B] text-white hover:border-white/25'
                        }`}
                      >
                        <div className="font-display text-sm font-bold">
                          {s.code}
                        </div>
                        <div
                          className={`font-mono-num text-[10px] ${
                            selected ? 'text-[#09090B]/80 font-semibold' : 'text-zinc-400'
                          }`}
                        >
                          {s.widthCm}×{s.heightCm}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sim-quantity"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Quantidade de Camisetas
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    onClick={() =>
                      onChangeInput((prev) => ({
                        ...prev,
                        quantity: Math.max(1, prev.quantity - 1),
                      }))
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 bg-[#09090B] text-white hover:border-[#D4AF37]/60"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="sim-quantity"
                    type="number"
                    min={1}
                    max={5000}
                    value={input.quantity}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      onChangeInput((prev) => ({
                        ...prev,
                        quantity: Number.isFinite(val) && val > 0 ? val : 1,
                      }));
                    }}
                    className="font-mono-num h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-center text-base font-semibold text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    onClick={() =>
                      onChangeInput((prev) => ({
                        ...prev,
                        quantity: prev.quantity + 1,
                      }))
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 bg-[#09090B] text-white hover:border-[#D4AF37]/60"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  {[1, 5, 10, 25, 50, 100].map((presetQty) => (
                    <button
                      key={presetQty}
                      type="button"
                      onClick={() =>
                        onChangeInput((prev) => ({ ...prev, quantity: presetQty }))
                      }
                      className={`font-mono-num flex-1 rounded border py-1 text-[11px] transition-colors ${
                        input.quantity === presetQty
                          ? 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#E9C964]'
                          : 'border-white/8 bg-[#09090B] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {presetQty}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Personalização DTF Principal (Frente e Costas) */}
          <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/8 pb-3">
              <h2 className="font-display text-base font-semibold text-white">
                2. Personalização DTF (Frente e Costas)
              </h2>
              <span className="text-xs text-zinc-400">
                Padrão: frente e costas · Rolo {formatCm(config.dtfRollWidthCm, 0)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    key: 'front',
                    title: 'Personalização Frontal',
                    subtitle: 'Frente da camiseta',
                    data: input.front,
                  },
                  {
                    key: 'back',
                    title: 'Personalização Traseira',
                    subtitle: 'Costas da camiseta',
                    data: input.back,
                  },
                ] as const
              ).map((area) => (
                <div
                  key={area.key}
                  className={`rounded-lg border p-4 transition-colors ${
                    area.data.enabled
                      ? 'border-[#D4AF37]/40 bg-[#09090B]'
                      : 'border-white/8 bg-[#09090B]/60 opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {area.title}
                      </div>
                      <div className="text-xs text-zinc-400">{area.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={area.data.enabled}
                      onClick={() =>
                        updatePrintArea(area.key, { enabled: !area.data.enabled })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        area.data.enabled ? 'bg-[#D4AF37]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-[#09090B] transition-transform ${
                          area.data.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {area.data.enabled && (
                    <div className="mt-3.5 space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-zinc-400">
                            Largura (cm)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={120}
                            step={0.5}
                            value={area.data.widthCm}
                            onChange={(e) =>
                              updatePrintArea(area.key, {
                                widthCm: Math.max(0.5, Number(e.target.value) || 0),
                              })
                            }
                            className="font-mono-num mt-1 h-9 w-full rounded-md border border-white/12 bg-[#111114] px-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-zinc-400">
                            Altura (cm)
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={120}
                            step={0.5}
                            value={area.data.heightCm}
                            onChange={(e) =>
                              updatePrintArea(area.key, {
                                heightCm: Math.max(0.5, Number(e.target.value) || 0),
                              })
                            }
                            className="font-mono-num mt-1 h-9 w-full rounded-md border border-white/12 bg-[#111114] px-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-zinc-400">
                          Formato Rápido
                        </label>
                        <select
                          value=""
                          onChange={(e) => {
                            const found = PRINT_PRESETS.find(
                              (p) => p.label === e.target.value
                            );
                            if (found) {
                              applyPreset(area.key, found.widthCm, found.heightCm);
                            }
                          }}
                          className="mt-1 h-8 w-full rounded-md border border-white/10 bg-[#111114] px-2 text-xs text-zinc-200 focus:border-[#D4AF37] focus:outline-none"
                        >
                          <option value="" disabled>
                            Aplicar medida padrão...
                          </option>
                          {PRINT_PRESETS.map((preset) => (
                            <option key={preset.label} value={preset.label}>
                              {preset.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 3. Adicionais: Nome, Número e Mangas */}
          <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/8 pb-3">
              <h2 className="font-display text-base font-semibold text-white">
                3. Adicionais de Personalização
              </h2>
              <span className="text-xs text-zinc-400">
                Calcula consumo real no rolo DTF + taxa de aplicação
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {/* Nome Personalizado */}
              <div
                className={`rounded-lg border p-3.5 ${
                  input.customName.enabled
                    ? 'border-[#D4AF37]/40 bg-[#09090B]'
                    : 'border-white/8 bg-[#09090B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-white">
                      Nome Personalizado
                    </div>
                    <div className="font-mono-num text-[11px] text-zinc-400">
                      Adicional: {formatBRL(config.addonRates.customNameFee)}/un + DTF
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={input.customName.enabled}
                    onClick={() =>
                      updatePrintArea('customName', {
                        enabled: !input.customName.enabled,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      input.customName.enabled ? 'bg-[#D4AF37]' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-[#09090B] transition-transform ${
                        input.customName.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {input.customName.enabled && (
                  <div className="mt-3 space-y-2.5">
                    <input
                      type="text"
                      placeholder="Texto de referência (ex: SILVA)"
                      value={input.customNameText || ''}
                      onChange={(e) =>
                        onChangeInput((prev) => ({
                          ...prev,
                          customNameText: e.target.value,
                        }))
                      }
                      className="h-8 w-full rounded border border-white/10 bg-[#111114] px-2.5 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-zinc-400">Larg. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={input.customName.widthCm}
                          onChange={(e) =>
                            updatePrintArea('customName', {
                              widthCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400">Alt. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={input.customName.heightCm}
                          onChange={(e) =>
                            updatePrintArea('customName', {
                              heightCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Número */}
              <div
                className={`rounded-lg border p-3.5 ${
                  input.customNumber.enabled
                    ? 'border-[#D4AF37]/40 bg-[#09090B]'
                    : 'border-white/8 bg-[#09090B]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-medium text-white">
                      Número
                    </div>
                    <div className="font-mono-num text-[11px] text-zinc-400">
                      Adicional: {formatBRL(config.addonRates.customNumberFee)}/un + DTF
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={input.customNumber.enabled}
                    onClick={() =>
                      updatePrintArea('customNumber', {
                        enabled: !input.customNumber.enabled,
                      })
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      input.customNumber.enabled ? 'bg-[#D4AF37]' : 'bg-zinc-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-[#09090B] transition-transform ${
                        input.customNumber.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                {input.customNumber.enabled && (
                  <div className="mt-3 space-y-2.5">
                    <input
                      type="text"
                      placeholder="Número ref. (ex: 10)"
                      value={input.customNumberText || ''}
                      onChange={(e) =>
                        onChangeInput((prev) => ({
                          ...prev,
                          customNumberText: e.target.value,
                        }))
                      }
                      className="font-mono-num h-8 w-full rounded border border-white/10 bg-[#111114] px-2.5 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-zinc-400">Larg. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={input.customNumber.widthCm}
                          onChange={(e) =>
                            updatePrintArea('customNumber', {
                              widthCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400">Alt. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={input.customNumber.heightCm}
                          onChange={(e) =>
                            updatePrintArea('customNumber', {
                              heightCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Manga Esquerda & Direita */}
              {(
                [
                  {
                    key: 'sleeveLeft',
                    label: 'Estampa Manga Esquerda',
                    data: input.sleeveLeft,
                  },
                  {
                    key: 'sleeveRight',
                    label: 'Estampa Manga Direita',
                    data: input.sleeveRight,
                  },
                ] as const
              ).map((sleeve) => (
                <div
                  key={sleeve.key}
                  className={`rounded-lg border p-3.5 ${
                    sleeve.data.enabled
                      ? 'border-[#D4AF37]/40 bg-[#09090B]'
                      : 'border-white/8 bg-[#09090B]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium text-white">
                        {sleeve.label}
                      </div>
                      <div className="font-mono-num text-[11px] text-zinc-400">
                        Adicional: {formatBRL(config.addonRates.sleeveFee)}/un + DTF
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={sleeve.data.enabled}
                      onClick={() =>
                        updatePrintArea(sleeve.key, {
                          enabled: !sleeve.data.enabled,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                        sleeve.data.enabled ? 'bg-[#D4AF37]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-[#09090B] transition-transform ${
                          sleeve.data.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {sleeve.data.enabled && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-zinc-400">Larg. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={sleeve.data.widthCm}
                          onChange={(e) =>
                            updatePrintArea(sleeve.key, {
                              widthCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400">Alt. (cm)</label>
                        <input
                          type="number"
                          min={1}
                          step={0.5}
                          value={sleeve.data.heightCm}
                          onChange={(e) =>
                            updatePrintArea(sleeve.key, {
                              heightCm: Math.max(0.5, Number(e.target.value) || 0),
                            })
                          }
                          className="font-mono-num mt-0.5 h-8 w-full rounded border border-white/10 bg-[#111114] px-2 text-xs text-white focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 4. Descontos e Identificação do Pedido */}
          <section className="rounded-xl border border-white/10 bg-[#111114] p-5">
            <h2 className="font-display border-b border-white/8 pb-3 text-base font-semibold text-white">
              4. Descontos e Dados do Orçamento
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Desconto Comercial
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex rounded-lg border border-white/10 bg-[#09090B] p-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeInput((prev) => ({
                          ...prev,
                          discountType: 'percent',
                        }))
                      }
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        input.discountType === 'percent'
                          ? 'bg-[#D4AF37] text-[#09090B]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      %
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeInput((prev) => ({
                          ...prev,
                          discountType: 'fixed',
                        }))
                      }
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        input.discountType === 'fixed'
                          ? 'bg-[#D4AF37] text-[#09090B]'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      R$
                    </button>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={input.discountType === 'percent' ? 100 : undefined}
                    step={input.discountType === 'percent' ? 0.5 : 1}
                    value={input.discountValue}
                    onChange={(e) =>
                      onChangeInput((prev) => ({
                        ...prev,
                        discountValue: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="font-mono-num h-9 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sim-customer"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Cliente / Empresa (opcional)
                </label>
                <input
                  id="sim-customer"
                  type="text"
                  placeholder="Ex: Academia Iron Fitness"
                  value={input.customerName || ''}
                  onChange={(e) =>
                    onChangeInput((prev) => ({
                      ...prev,
                      customerName: e.target.value,
                    }))
                  }
                  className="mt-2 h-9 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sim-phone"
                  className="block text-xs font-medium text-zinc-300"
                >
                  WhatsApp do Cliente (DDD + Número)
                </label>
                <input
                  id="sim-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="(11) 99999-9999"
                  value={input.customerPhone || ''}
                  onChange={(e) =>
                    onChangeInput((prev) => ({
                      ...prev,
                      customerPhone: e.target.value,
                    }))
                  }
                  className="font-mono-num mt-2 h-9 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none"
                />
                {normalizedPhone && (
                  <p className="font-mono-num mt-1 text-[11px] text-[#E9C964]">
                    Envio direto para +{normalizedPhone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="sim-notes"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Observações / Prazo (opcional)
                </label>
                <input
                  id="sim-notes"
                  type="text"
                  placeholder="Ex: Produção em 7 dias úteis"
                  value={input.notes || ''}
                  onChange={(e) =>
                    onChangeInput((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  className="mt-2 h-9 w-full rounded-lg border border-white/12 bg-[#09090B] px-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* DTF Roll Nesting Visualizer */}
          <DtfRollVisualizer input={input} quote={quote} />
        </div>

        {/* RIGHT COLUMN: Sticky Real-Time Financial Summary */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-5">
          {/* Primary Selling Price Card */}
          <div className="rounded-xl border border-[#D4AF37]/40 bg-[#111114] p-5">
            <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-4">
              <div>
                <span className="text-xs font-medium text-[#E9C964]">
                  Orçamento Calculado em Tempo Real
                </span>
                <h3 className="font-display mt-0.5 text-lg font-bold text-white">
                  {quote.quality.name} · Tamanho {quote.size.code}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {quote.quantity} {quote.quantity === 1 ? 'camiseta' : 'camisetas'} ·{' '}
                  {quote.packing.piecesPerUnit} estampas/peça
                </p>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-zinc-400">Preço Unitário</div>
                <div className="font-mono-num text-2xl font-bold text-[#E9C964]">
                  {formatBRL(quote.finalUnitPrice)}
                </div>
              </div>
            </div>

            {/* Order Total Hero */}
            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-400">Valor Total do Pedido</div>
                {quote.discountAmount > 0 && (
                  <div className="font-mono-num mt-0.5 text-xs text-zinc-400 line-through">
                    {formatBRL(quote.orderSubtotal)}
                  </div>
                )}
              </div>
              <div className="font-mono-num text-3xl font-extrabold tracking-tight text-white">
                {formatBRL(quote.orderTotal)}
              </div>
            </div>

            {quote.discountAmount > 0 && (
              <div className="mt-2 flex items-center justify-between text-xs text-amber-300">
                <span>Desconto aplicado</span>
                <span className="font-mono-num font-semibold">
                  -{formatBRL(quote.discountAmount)}
                </span>
              </div>
            )}

            {(negativeMargin || lowMargin) && (
              <div
                className={`mt-4 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  negativeMargin
                    ? 'border-red-500/40 bg-red-500/10 text-red-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {negativeMargin
                    ? 'Atenção: o desconto aplicado deixou o preço abaixo do custo real de produção.'
                    : `Margem efetiva reduzida (${formatPercent(quote.effectiveMarginPercent)}) em função do desconto concedido.`}
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-5 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gold-gradient-bg inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-[#09090B] transition-opacity hover:opacity-95 whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                {normalizedPhone
                  ? 'Enviar para WhatsApp do Cliente'
                  : 'Enviar Orçamento via WhatsApp'}
              </a>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={onSaveQuote}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#09090B] px-4 py-2 text-xs font-semibold text-[#E9C964] transition-colors hover:bg-[#D4AF37]/10 whitespace-nowrap"
                >
                  <Save className="h-3.5 w-3.5" />
                  Salvar Orçamento
                </button>
                <button
                  type="button"
                  onClick={onCopyWhatsApp}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#09090B] px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#D4AF37]/40 hover:text-white whitespace-nowrap"
                >
                  {copiedWhatsApp ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar Texto
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowMessagePreview((v) => !v)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#09090B] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  {showMessagePreview ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      Ocultar Prévia
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      Prévia WhatsApp
                    </>
                  )}
                </button>
              </div>
            </div>

            {showMessagePreview && (
              <div className="mt-3 rounded-lg border border-white/10 bg-[#09090B] p-3">
                <div className="mb-1.5 text-[11px] font-medium text-[#E9C964]">
                  Mensagem que será enviada no WhatsApp:
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-zinc-200">
                  {whatsappMessage}
                </pre>
              </div>
            )}
          </div>

          {/* Admin 4-Pillar Separation: Custo, Preço de Venda, Lucro, Margem */}
          {showAdminFinancials && (
            <div className="rounded-xl border border-white/10 bg-[#111114] p-5 space-y-5">
              <div>
                <h4 className="font-display text-sm font-semibold text-white">
                  Detalhamento Financeiro (Visão Administrador)
                </h4>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Separação transparente entre custo real, venda, lucro e margem ({formatPercent(quote.targetMarginPercent, 0)} alvo → divisor {quote.marginDivisor.toFixed(2).replace('.', ',')})
                </p>
              </div>

              {/* Four Key Separation Pillars (Rule 9) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-white/8 bg-[#09090B] p-3">
                  <div className="text-[11px] text-zinc-400">Custo Total / Un.</div>
                  <div className="font-mono-num mt-1 text-lg font-bold text-white">
                    {formatBRL(quote.totalUnitCost)}
                  </div>
                  <div className="font-mono-num text-[11px] text-zinc-500">
                    Pedido: {formatBRL(quote.totalOrderCost)}
                  </div>
                </div>

                <div className="rounded-lg border border-white/8 bg-[#09090B] p-3">
                  <div className="text-[11px] text-zinc-400">Preço de Venda / Un.</div>
                  <div className="font-mono-num mt-1 text-lg font-bold text-white">
                    {formatBRL(quote.finalUnitPrice)}
                  </div>
                  <div className="font-mono-num text-[11px] text-zinc-500">
                    Tabela: {formatBRL(quote.tableUnitPrice)}
                  </div>
                </div>

                <div className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-3">
                  <div className="text-[11px] text-[#E9C964]">Lucro / Camiseta</div>
                  <div
                    className={`font-mono-num mt-1 text-lg font-bold ${
                      quote.profitPerUnit >= 0 ? 'text-[#E9C964]' : 'text-red-400'
                    }`}
                  >
                    {formatBRL(quote.profitPerUnit)}
                  </div>
                  <div className="font-mono-num text-[11px] text-zinc-300">
                    Lucro total: {formatBRL(quote.totalProfit)}
                  </div>
                </div>

                <div className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/8 p-3">
                  <div className="text-[11px] text-[#E9C964]">Margem Efetiva</div>
                  <div
                    className={`font-mono-num mt-1 text-lg font-bold ${
                      quote.effectiveMarginPercent >= 30
                        ? 'text-[#E9C964]'
                        : quote.effectiveMarginPercent > 0
                        ? 'text-amber-300'
                        : 'text-red-400'
                    }`}
                  >
                    {formatPercent(quote.effectiveMarginPercent)}
                  </div>
                  <div className="font-mono-num text-[11px] text-zinc-300">
                    Meta: {formatPercent(quote.targetMarginPercent, 0)} s/ venda
                  </div>
                </div>
              </div>

              {/* Exact Cost Line Items */}
              <div className="border-t border-white/8 pt-4">
                <div className="mb-2.5 text-xs font-semibold text-zinc-300">
                  Composição do Custo Unitário
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">
                      Custo da camiseta ({quote.quality.name})
                    </dt>
                    <dd className="font-mono-num font-medium text-white">
                      {formatBRL(quote.shirtCost)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">
                      DTF líquido ({formatCm(quote.packing.rollLengthPerUnitCm)}/un)
                    </dt>
                    <dd className="font-mono-num text-zinc-300">
                      {formatBRL(quote.dtfNetCostPerUnit)}
                    </dd>
                  </div>

                  {config.lossApplyMode === 'dtf' && (
                    <div className="flex items-center justify-between">
                      <dt className="text-zinc-400">
                        Reserva de perdas DTF ({formatPercent(config.lossReservePercent, 0)})
                      </dt>
                      <dd className="font-mono-num text-zinc-300">
                        {formatBRL(quote.dtfLossReservePerUnit)}
                      </dd>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/6 pt-1.5">
                    <dt className="font-medium text-zinc-200">
                      Custo de DTF total / un.
                    </dt>
                    <dd className="font-mono-num font-semibold text-white">
                      {formatBRL(quote.dtfCostPerUnit)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between">
                    <dt className="text-zinc-400">
                      Reserva operacional (prensa/aplicação)
                    </dt>
                    <dd className="font-mono-num text-zinc-300">
                      {formatBRL(quote.operationalBasePerUnit)}
                    </dd>
                  </div>

                  {quote.addonsCostPerUnit > 0 && (
                    <div className="flex items-center justify-between">
                      <dt className="text-zinc-400">
                        Adicionais (nome / número / mangas)
                      </dt>
                      <dd className="font-mono-num text-zinc-300">
                        {formatBRL(quote.addonsCostPerUnit)}
                      </dd>
                    </div>
                  )}

                  {config.lossApplyMode === 'production' && (
                    <div className="flex items-center justify-between">
                      <dt className="text-zinc-400">
                        Reserva de perdas s/ produção ({formatPercent(config.lossReservePercent, 0)})
                      </dt>
                      <dd className="font-mono-num text-zinc-300">
                        {formatBRL(quote.productionLossExtraPerUnit)}
                      </dd>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-white/6 pt-1.5">
                    <dt className="font-medium text-zinc-200">
                      Custo operacional total / un.
                    </dt>
                    <dd className="font-mono-num font-semibold text-white">
                      {formatBRL(quote.operationalTotalPerUnit)}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/12 pt-2.5 text-sm">
                    <dt className="font-semibold text-white">
                      Custo total por unidade
                    </dt>
                    <dd className="font-mono-num font-bold text-[#E9C964]">
                      {formatBRL(quote.totalUnitCost)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Order Totals */}
              <div className="border-t border-white/8 pt-4">
                <div className="mb-2.5 text-xs font-semibold text-zinc-300">
                  Resumo Consolidado do Pedido ({quote.quantity} un.)
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Total em camisetas</dt>
                    <dd className="font-mono-num text-zinc-200">
                      {formatBRL(quote.totalShirtCost)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Total em DTF (com perda)</dt>
                    <dd className="font-mono-num text-zinc-200">
                      {formatBRL(quote.totalDtfCost)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Total operacional e adicionais</dt>
                    <dd className="font-mono-num text-zinc-200">
                      {formatBRL(quote.totalOperationalCost)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 font-semibold">
                    <dt className="text-white">Custo Total do Pedido</dt>
                    <dd className="font-mono-num text-white">
                      {formatBRL(quote.totalOrderCost)}
                    </dd>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <dt className="text-[#E9C964]">Lucro Líquido do Pedido</dt>
                    <dd className="font-mono-num text-[#E9C964]">
                      {formatBRL(quote.totalProfit)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
