import React, { useState } from 'react';
import {
  ArrowUpRight,
  FileText,
  MessageCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminPricingConfig, SavedQuote } from '../types/pricing';
import {
  buildWhatsAppSummary,
  buildWhatsAppUrl,
  calculateQuote,
  formatBRL,
  formatPercent,
  formatPhoneBR,
} from '../utils/calculator';

interface SavedQuotesProps {
  quotes: SavedQuote[];
  config: AdminPricingConfig;
  showAdminFinancials: boolean;
  onLoadQuote: (quote: SavedQuote) => void;
  onDeleteQuote: (id: string) => void;
  onGoToSimulator: () => void;
}

export const SavedQuotes: React.FC<SavedQuotesProps> = ({
  quotes,
  config,
  showAdminFinancials,
  onLoadQuote,
  onDeleteQuote,
  onGoToSimulator,
}) => {
  const [search, setSearch] = useState('');

  const filtered = quotes.filter((q) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      q.customerName.toLowerCase().includes(term) ||
      (q.customerPhone || '').toLowerCase().includes(term) ||
      q.summary.qualityName.toLowerCase().includes(term) ||
      q.summary.sizeCode.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111114] p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Histórico de Orçamentos Salvos
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Reabra qualquer orçamento no simulador ou envie diretamente para o WhatsApp do cliente.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, telefone ou malha..."
            className="h-10 w-full rounded-lg border border-white/12 bg-[#09090B] pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#111114] px-6 py-14 text-center">
          <FileText className="h-9 w-9 text-[#D4AF37]/70" />
          <h3 className="font-display mt-3 text-base font-semibold text-white">
            {quotes.length === 0
              ? 'Nenhum orçamento salvo ainda'
              : 'Nenhum orçamento encontrado para essa busca'}
          </h3>
          <p className="mt-1 max-w-md text-xs text-zinc-400">
            {quotes.length === 0
              ? 'Configure um pedido no Simulador de Orçamento e clique em "Salvar Orçamento" para registrar aqui.'
              : 'Tente buscar outro nome de cliente ou qualidade de camiseta.'}
          </p>
          {quotes.length === 0 && (
            <button
              type="button"
              onClick={onGoToSimulator}
              className="gold-gradient-bg mt-5 rounded-lg px-4 py-2 text-xs font-bold text-[#09090B]"
            >
              Ir para o Simulador
            </button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((q) => {
            const phone = q.customerPhone || q.input.customerPhone;
            const liveQuote = calculateQuote(q.input, config);
            const whatsappMsg = buildWhatsAppSummary(q.input, liveQuote);
            const whatsappUrl = buildWhatsAppUrl(phone, whatsappMsg);

            return (
              <article
                key={q.id}
                className="rounded-xl border border-white/10 bg-[#111114] p-5 transition-colors hover:border-[#D4AF37]/40"
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/8 pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-white">
                      {q.customerName || 'Orçamento sem cliente'}
                    </h3>
                    <div className="mt-0.5 text-xs text-zinc-400">
                      {q.summary.qualityName} · Tam. {q.summary.sizeCode} ·{' '}
                      {q.summary.quantity} un. ·{' '}
                      {new Date(q.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                    {phone && (
                      <div className="font-mono-num mt-0.5 text-[11px] text-[#E9C964]">
                        WhatsApp: {formatPhoneBR(phone)}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteQuote(q.id)}
                    aria-label="Excluir orçamento"
                    className="rounded-lg border border-white/8 bg-[#09090B] p-2 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2">
                    <div className="text-[11px] text-zinc-400">Total do Pedido</div>
                    <div className="font-mono-num mt-0.5 text-base font-bold text-white">
                      {formatBRL(q.summary.orderTotal)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/8 bg-[#09090B] px-3 py-2">
                    <div className="text-[11px] text-zinc-400">Valor Unitário</div>
                    <div className="font-mono-num mt-0.5 text-base font-bold text-[#E9C964]">
                      {formatBRL(q.summary.finalUnitPrice)}
                    </div>
                  </div>
                </div>

                {showAdminFinancials && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                    <span>
                      Custo/un:{' '}
                      <strong className="font-mono-num text-zinc-200">
                        {formatBRL(q.summary.totalUnitCost)}
                      </strong>
                    </span>
                    <span>
                      Lucro:{' '}
                      <strong className="font-mono-num text-[#E9C964]">
                        {formatBRL(q.summary.totalProfit)}
                      </strong>
                    </span>
                    <span>
                      Margem:{' '}
                      <strong className="font-mono-num text-zinc-200">
                        {formatPercent(q.summary.effectiveMarginPercent)}
                      </strong>
                    </span>
                  </div>
                )}

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-gradient-bg inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-[#09090B] transition-opacity hover:opacity-95"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Enviar WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onLoadQuote(q)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#09090B] px-3.5 py-2 text-xs font-semibold text-[#E9C964] transition-colors hover:bg-[#D4AF37]/10"
                  >
                    Abrir no Simulador
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
