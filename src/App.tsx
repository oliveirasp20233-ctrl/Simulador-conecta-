import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calculator,
  FileSpreadsheet,
  FolderOpen,
  Menu,
  Save,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DEFAULT_ADMIN_CONFIG,
  DEFAULT_SIMULATOR_INPUT,
} from './constants/defaults';
import {
  AdminPricingConfig,
  SavedQuote,
  ShirtSizeCode,
  SimulatorInput,
} from './types/pricing';
import {
  buildWhatsAppSummary,
  calculateQuote,
  formatBRL,
  formatPercent,
} from './utils/calculator';
import { BudgetSimulator } from './components/BudgetSimulator';
import { PriceTable } from './components/PriceTable';
import { FinancialCharts } from './components/FinancialCharts';
import { AdminPanel } from './components/AdminPanel';
import { SavedQuotes } from './components/SavedQuotes';

type AppTab = 'simulator' | 'table' | 'charts' | 'quotes' | 'admin';

const STORAGE_CONFIG_KEY = 'conecta5_admin_config_v1';
const STORAGE_QUOTES_KEY = 'conecta5_saved_quotes_v1';
const STORAGE_INPUT_KEY = 'conecta5_sim_input_v1';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('simulator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAdminFinancials, setShowAdminFinancials] = useState(true);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);

  const [config, setConfig] = useState<AdminPricingConfig>(() =>
    loadStored<AdminPricingConfig>(STORAGE_CONFIG_KEY, DEFAULT_ADMIN_CONFIG)
  );
  const [input, setInput] = useState<SimulatorInput>(() =>
    loadStored<SimulatorInput>(STORAGE_INPUT_KEY, DEFAULT_SIMULATOR_INPUT)
  );
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>(() =>
    loadStored<SavedQuote[]>(STORAGE_QUOTES_KEY, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_INPUT_KEY, JSON.stringify(input));
    } catch {
      // ignore storage quota errors
    }
  }, [input]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(savedQuotes));
    } catch {
      // ignore storage quota errors
    }
  }, [savedQuotes]);

  const quote = useMemo(() => calculateQuote(input, config), [input, config]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleSaveQuote = () => {
    const newEntry: SavedQuote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      customerName: input.customerName?.trim() || 'Cliente Avulso',
      customerPhone: input.customerPhone?.trim() || '',
      input: JSON.parse(JSON.stringify(input)) as SimulatorInput,
      summary: {
        qualityName: quote.quality.name,
        sizeCode: quote.size.code,
        quantity: quote.quantity,
        totalUnitCost: quote.totalUnitCost,
        finalUnitPrice: quote.finalUnitPrice,
        orderTotal: quote.orderTotal,
        totalProfit: quote.totalProfit,
        effectiveMarginPercent: quote.effectiveMarginPercent,
        dtfMetersUsed: quote.packing.rollLengthUsedMeters,
      },
    };
    setSavedQuotes((prev) => [newEntry, ...prev]);
    showToast('Orçamento salvo no histórico comercial.');
  };

  const handleCopyWhatsApp = async () => {
    const text = buildWhatsAppSummary(input, quote);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhatsApp(true);
      showToast('Resumo copiado para envio no WhatsApp.');
      window.setTimeout(() => setCopiedWhatsApp(false), 2200);
    } catch {
      showToast('Não foi possível copiar automaticamente.');
    }
  };

  const handleSelectFromMatrix = (qualityId: string, sizeCode: ShirtSizeCode) => {
    setInput((prev) => ({
      ...prev,
      qualityId,
      sizeCode,
    }));
    setActiveTab('simulator');
    showToast('Qualidade e tamanho carregados no simulador.');
  };

  const handleLoadSavedQuote = (saved: SavedQuote) => {
    setInput(saved.input);
    setActiveTab('simulator');
    showToast('Orçamento carregado no simulador.');
  };

  const handleDeleteSavedQuote = (id: string) => {
    setSavedQuotes((prev) => prev.filter((q) => q.id !== id));
    showToast('Orçamento removido.');
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_ADMIN_CONFIG);
    showToast('Parâmetros restaurados para os valores padrão CONECTA 5.0.');
  };

  const handleResetSimulator = () => {
    setInput({
      ...DEFAULT_SIMULATOR_INPUT,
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
    });
    showToast('Simulador redefinido.');
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    count?: number;
  }> = [
    { id: 'simulator', label: 'Simulador de Orçamento', icon: Calculator },
    { id: 'table', label: 'Tabela de Preços', icon: FileSpreadsheet },
    { id: 'charts', label: 'Gráficos Financeiros', icon: BarChart3 },
    {
      id: 'quotes',
      label: 'Orçamentos Salvos',
      icon: FolderOpen,
      count: savedQuotes.length,
    },
    { id: 'admin', label: 'Controle Administrativo', icon: SlidersHorizontal },
  ];

  const activeTitle =
    navItems.find((item) => item.id === activeTab)?.label ?? 'CONECTA 5.0';

  return (
    <div className="min-h-screen bg-[#09090B] text-white lg:flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-68 shrink-0 flex-col border-r border-white/10 bg-[#09090B] lg:flex">
        {/* Brand Logo Box */}
        <div className="border-b border-white/10 px-5 py-5">
          <div className="flex items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black p-2">
            {!logoError ? (
              <img
                src="/assets/aistudio/Screenshot_20261022_090607_WhatsAppBusiness_56c4a068.jpg"
                alt="CONECTA 5.0"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-16 w-auto object-contain"
              />
            ) : (
              <div className="py-2 text-center font-display text-xl font-extrabold tracking-tight">
                <span className="text-white">CONECTA </span>
                <span className="gold-gradient-text">5.0</span>
              </div>
            )}
          </div>
          <div className="mt-3 text-center text-xs font-medium text-zinc-400">
            Simulador Comercial e Custos DTF
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 p-3.5" aria-label="Navegação principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#E9C964]'
                    : 'border border-transparent text-zinc-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-[#D4AF37]' : 'text-zinc-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="font-mono-num text-xs text-zinc-400">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Config Summary Footer in Sidebar */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-lg border border-white/8 bg-[#111114] p-3.5 text-xs">
            <div className="font-semibold text-white">Parâmetros Ativos</div>
            <dl className="mt-2 space-y-1 text-zinc-400">
              <div className="flex justify-between">
                <dt>Margem alvo</dt>
                <dd className="font-mono-num font-semibold text-[#E9C964]">
                  {formatPercent(config.profitMarginPercent, 0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Rolo DTF</dt>
                <dd className="font-mono-num text-zinc-200">
                  {config.dtfRollWidthCm} cm · {formatBRL(config.dtfPurchaseCost)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Operacional</dt>
                <dd className="font-mono-num text-zinc-200">
                  {formatBRL(config.operationalReservePerUnit)}/un
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Perdas</dt>
                <dd className="font-mono-num text-zinc-200">
                  {formatPercent(config.lossReservePercent, 0)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Single row, 3 clean zones */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-white/10 bg-[#09090B]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          {/* Zone 1: Brand (mobile) / Context Title (desktop) */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#111114] text-white lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
            <div className="flex items-center gap-2.5 lg:hidden">
              {!logoError ? (
                <img
                  src="/assets/aistudio/Screenshot_20261022_090607_WhatsAppBusiness_56c4a068.jpg"
                  alt="CONECTA 5.0"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <span className="font-display text-base font-extrabold text-white whitespace-nowrap">
                  CONECTA <span className="text-[#D4AF37]">5.0</span>
                </span>
              )}
            </div>
            <h1 className="hidden font-display text-base font-bold text-white truncate lg:block">
              {activeTitle}
            </h1>
          </div>

          {/* Zone 2: Quick Nav Tabs on medium/tablet or compact info */}
          <div className="hidden md:flex items-center gap-5 text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'simulator'
                  ? 'font-semibold text-[#E9C964]'
                  : 'hover:text-white'
              }`}
            >
              Simulador
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('table')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'table'
                  ? 'font-semibold text-[#E9C964]'
                  : 'hover:text-white'
              }`}
            >
              Tabela 30.1–Pima
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('charts')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'charts'
                  ? 'font-semibold text-[#E9C964]'
                  : 'hover:text-white'
              }`}
            >
              Gráficos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'admin'
                  ? 'font-semibold text-[#E9C964]'
                  : 'hover:text-white'
              }`}
            >
              Admin
            </button>
          </div>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleSaveQuote}
              className="gold-gradient-bg inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-[#09090B] transition-opacity hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <Save className="h-3.5 w-3.5" />
              Salvar Orçamento
            </button>
          </div>
        </header>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="no-print border-b border-white/10 bg-[#111114] p-3 lg:hidden">
            <nav className="grid grid-cols-1 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      active
                        ? 'bg-[#D4AF37]/15 text-[#E9C964]'
                        : 'text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span className="font-mono-num text-xs text-zinc-400">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Toast Feedback */}
        {toastMessage && (
          <div
            role="status"
            className="no-print fixed bottom-5 right-5 z-50 rounded-lg border border-[#D4AF37]/50 bg-[#111114] px-4 py-2.5 text-xs font-medium text-[#E9C964] shadow-xl"
          >
            {toastMessage}
          </div>
        )}

        {/* Active View Viewport */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 p-4 sm:p-6">
          {activeTab === 'simulator' && (
            <BudgetSimulator
              config={config}
              input={input}
              quote={quote}
              showAdminFinancials={showAdminFinancials}
              onToggleAdminFinancials={() => setShowAdminFinancials((v) => !v)}
              onChangeInput={setInput}
              onResetInput={handleResetSimulator}
              onSaveQuote={handleSaveQuote}
              onCopyWhatsApp={handleCopyWhatsApp}
              copiedWhatsApp={copiedWhatsApp}
            />
          )}

          {activeTab === 'table' && (
            <PriceTable
              config={config}
              currentInput={input}
              showAdminFinancials={showAdminFinancials}
              onToggleAdminFinancials={() => setShowAdminFinancials((v) => !v)}
              onSelectCombination={handleSelectFromMatrix}
            />
          )}

          {activeTab === 'charts' && (
            <FinancialCharts config={config} input={input} quote={quote} />
          )}

          {activeTab === 'quotes' && (
            <SavedQuotes
              quotes={savedQuotes}
              config={config}
              showAdminFinancials={showAdminFinancials}
              onLoadQuote={handleLoadSavedQuote}
              onDeleteQuote={handleDeleteSavedQuote}
              onGoToSimulator={() => setActiveTab('simulator')}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPanel
              config={config}
              onChangeConfig={setConfig}
              onResetDefaults={handleResetDefaults}
            />
          )}
        </main>
      </div>
    </div>
  );
}
