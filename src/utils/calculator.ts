import {
  AdminPricingConfig,
  DtfPackingResult,
  PackedRect,
  PrintPieceKind,
  QuoteBreakdown,
  ShirtQuality,
  ShirtSizeSpec,
  SimulatorInput,
} from '../types/pricing';

interface RawPiece {
  kind: PrintPieceKind;
  label: string;
  w: number;
  h: number;
}

interface Shelf {
  y: number;
  height: number;
  usedWidth: number;
}

function runShelfPacking(
  pieces: RawPiece[],
  rollWidth: number,
  spacing: number,
  strategy: 'minHeight' | 'minWidth' | 'asIs' | 'smartRow'
): { totalLength: number; packed: PackedRect[] } {
  const shelves: Shelf[] = [];
  const packed: PackedRect[] = [];

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    const pw = Math.max(0.1, piece.w);
    const ph = Math.max(0.1, piece.h);

    const canNormal = pw <= rollWidth;
    const canRotated = ph <= rollWidth;

    if (!canNormal && !canRotated) {
      // Oversized piece: clamp to roll width visually and place on its own shelf
      const lastY = shelves.length > 0 ? shelves[shelves.length - 1].y + shelves[shelves.length - 1].height + spacing : 0;
      const newShelf: Shelf = { y: lastY, height: ph, usedWidth: rollWidth };
      shelves.push(newShelf);
      packed.push({
        id: `${piece.kind}-${i}`,
        kind: piece.kind,
        label: piece.label,
        x: 0,
        y: lastY,
        width: pw,
        height: ph,
        rotated: false,
      });
      continue;
    }

    // Choose candidate orientations
    const orientations: Array<{ w: number; h: number; rotated: boolean }> = [];
    if (canNormal) orientations.push({ w: pw, h: ph, rotated: false });
    if (canRotated && Math.abs(pw - ph) > 0.01) {
      orientations.push({ w: ph, h: pw, rotated: true });
    }

    if (strategy === 'minHeight') {
      orientations.sort((a, b) => a.h - b.h);
    } else if (strategy === 'minWidth') {
      orientations.sort((a, b) => a.w - b.w);
    }

    let placed = false;

    if (strategy === 'smartRow') {
      // Try placing in an existing shelf that minimizes height growth
      let bestShelfIdx = -1;
      let bestOrientation = orientations[0];
      let bestScore = Number.POSITIVE_INFINITY;

      for (let s = 0; s < shelves.length; s++) {
        const shelf = shelves[s];
        const gap = shelf.usedWidth > 0 ? spacing : 0;
        for (const ori of orientations) {
          if (shelf.usedWidth + gap + ori.w <= rollWidth + 1e-6) {
            const extraHeight = Math.max(0, ori.h - shelf.height);
            const leftover = rollWidth - (shelf.usedWidth + gap + ori.w);
            const score = extraHeight * 1000 + leftover;
            if (score < bestScore) {
              bestScore = score;
              bestShelfIdx = s;
              bestOrientation = ori;
            }
          }
        }
      }

      if (bestShelfIdx !== -1) {
        const shelf = shelves[bestShelfIdx];
        const gap = shelf.usedWidth > 0 ? spacing : 0;
        const x = shelf.usedWidth + gap;
        packed.push({
          id: `${piece.kind}-${i}`,
          kind: piece.kind,
          label: piece.label,
          x,
          y: shelf.y,
          width: bestOrientation.w,
          height: bestOrientation.h,
          rotated: bestOrientation.rotated,
        });
        shelf.usedWidth = x + bestOrientation.w;
        shelf.height = Math.max(shelf.height, bestOrientation.h);
        placed = true;
      } else {
        // Open new shelf using orientation with smallest height
        const minH = [...orientations].sort((a, b) => a.h - b.h)[0];
        const lastY =
          shelves.length > 0
            ? shelves[shelves.length - 1].y + shelves[shelves.length - 1].height + spacing
            : 0;
        shelves.push({ y: lastY, height: minH.h, usedWidth: minH.w });
        packed.push({
          id: `${piece.kind}-${i}`,
          kind: piece.kind,
          label: piece.label,
          x: 0,
          y: lastY,
          width: minH.w,
          height: minH.h,
          rotated: minH.rotated,
        });
        placed = true;
      }
    }

    if (!placed) {
      // First-fit shelf with preferred orientation
      for (let s = 0; s < shelves.length; s++) {
        const shelf = shelves[s];
        const gap = shelf.usedWidth > 0 ? spacing : 0;
        for (const ori of orientations) {
          if (shelf.usedWidth + gap + ori.w <= rollWidth + 1e-6) {
            const x = shelf.usedWidth + gap;
            packed.push({
              id: `${piece.kind}-${i}`,
              kind: piece.kind,
              label: piece.label,
              x,
              y: shelf.y,
              width: ori.w,
              height: ori.h,
              rotated: ori.rotated,
            });
            shelf.usedWidth = x + ori.w;
            shelf.height = Math.max(shelf.height, ori.h);
            placed = true;
            break;
          }
        }
        if (placed) break;
      }

      if (!placed) {
        const ori = orientations[0];
        const lastY =
          shelves.length > 0
            ? shelves[shelves.length - 1].y + shelves[shelves.length - 1].height + spacing
            : 0;
        shelves.push({ y: lastY, height: ori.h, usedWidth: ori.w });
        packed.push({
          id: `${piece.kind}-${i}`,
          kind: piece.kind,
          label: piece.label,
          x: 0,
          y: lastY,
          width: ori.w,
          height: ori.h,
          rotated: ori.rotated,
        });
      }
    }
  }

  const totalLength =
    shelves.length > 0
      ? shelves[shelves.length - 1].y + shelves[shelves.length - 1].height
      : 0;

  return { totalLength, packed };
}

export function packDtfRoll(
  input: SimulatorInput,
  config: AdminPricingConfig
): DtfPackingResult {
  const rollWidth = Math.max(10, config.dtfRollWidthCm);
  const purchaseLengthCm = Math.max(10, config.dtfPurchaseLengthMeters * 100);
  const linearCostPerCm = config.dtfPurchaseCost / purchaseLengthCm;
  const linearCostPerMeter = config.dtfPurchaseCost / Math.max(0.1, config.dtfPurchaseLengthMeters);
  const spacing = Math.max(0, config.printSpacingCm || 0);
  const quantity = Math.max(1, Math.floor(input.quantity || 1));

  const perUnitPieces: RawPiece[] = [];
  if (input.front.enabled && input.front.widthCm > 0 && input.front.heightCm > 0) {
    perUnitPieces.push({
      kind: 'front',
      label: 'Frente',
      w: input.front.widthCm,
      h: input.front.heightCm,
    });
  }
  if (input.back.enabled && input.back.widthCm > 0 && input.back.heightCm > 0) {
    perUnitPieces.push({
      kind: 'back',
      label: 'Costas',
      w: input.back.widthCm,
      h: input.back.heightCm,
    });
  }
  if (input.customName.enabled && input.customName.widthCm > 0 && input.customName.heightCm > 0) {
    perUnitPieces.push({
      kind: 'customName',
      label: 'Nome',
      w: input.customName.widthCm,
      h: input.customName.heightCm,
    });
  }
  if (input.customNumber.enabled && input.customNumber.widthCm > 0 && input.customNumber.heightCm > 0) {
    perUnitPieces.push({
      kind: 'customNumber',
      label: 'Número',
      w: input.customNumber.widthCm,
      h: input.customNumber.heightCm,
    });
  }
  if (input.sleeveLeft.enabled && input.sleeveLeft.widthCm > 0 && input.sleeveLeft.heightCm > 0) {
    perUnitPieces.push({
      kind: 'sleeveLeft',
      label: 'Manga Esq.',
      w: input.sleeveLeft.widthCm,
      h: input.sleeveLeft.heightCm,
    });
  }
  if (input.sleeveRight.enabled && input.sleeveRight.widthCm > 0 && input.sleeveRight.heightCm > 0) {
    perUnitPieces.push({
      kind: 'sleeveRight',
      label: 'Manga Dir.',
      w: input.sleeveRight.widthCm,
      h: input.sleeveRight.heightCm,
    });
  }

  if (perUnitPieces.length === 0) {
    return {
      rollWidthCm: rollWidth,
      rollLengthUsedCm: 0,
      rollLengthUsedMeters: 0,
      rollLengthPerUnitCm: 0,
      usedPrintAreaCm2: 0,
      rollAreaConsumedCm2: 0,
      utilizationPercent: 0,
      wastePercent: 0,
      totalPiecesCount: 0,
      piecesPerUnit: 0,
      packedRects: [],
      overflowPieces: [],
      linearCostPerCm,
      linearCostPerMeter,
    };
  }

  const overflowPieces: string[] = [];
  for (const p of perUnitPieces) {
    if (Math.min(p.w, p.h) > rollWidth) {
      overflowPieces.push(`${p.label} (${p.w}×${p.h} cm) excede a largura útil do rolo (${rollWidth} cm)`);
    }
  }

  // Cap direct simulation at 250 shirts for interactive 60fps performance; extrapolate cleanly above 250
  const simUnits = Math.min(quantity, 250);
  const scaleFactor = quantity / simUnits;

  const allPieces: RawPiece[] = [];
  for (let u = 0; u < simUnits; u++) {
    for (const p of perUnitPieces) {
      allPieces.push(p);
    }
  }

  // Test multiple ordering + orientation strategies and pick shortest total roll length
  const sortByMaxSideDesc = [...allPieces].sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));
  const sortByAreaDesc = [...allPieces].sort((a, b) => b.w * b.h - a.w * a.h);
  const sortByMinSideDesc = [...allPieces].sort((a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h));

  const candidates = [
    runShelfPacking(sortByMaxSideDesc, rollWidth, spacing, 'smartRow'),
    runShelfPacking(sortByAreaDesc, rollWidth, spacing, 'smartRow'),
    runShelfPacking(sortByMinSideDesc, rollWidth, spacing, 'minHeight'),
    runShelfPacking(allPieces, rollWidth, spacing, 'smartRow'),
    runShelfPacking(sortByAreaDesc, rollWidth, spacing, 'asIs'),
  ];

  candidates.sort((a, b) => a.totalLength - b.totalLength);
  const best = candidates[0];

  const rollLengthUsedCm = best.totalLength * scaleFactor;
  const rollLengthUsedMeters = rollLengthUsedCm / 100;
  const rollLengthPerUnitCm = rollLengthUsedCm / quantity;

  const singleUnitPrintArea = perUnitPieces.reduce((acc, p) => acc + p.w * p.h, 0);
  const usedPrintAreaCm2 = singleUnitPrintArea * quantity;
  const rollAreaConsumedCm2 = rollWidth * rollLengthUsedCm;
  const utilizationPercent =
    rollAreaConsumedCm2 > 0 ? Math.min(100, (usedPrintAreaCm2 / rollAreaConsumedCm2) * 100) : 0;

  return {
    rollWidthCm: rollWidth,
    rollLengthUsedCm,
    rollLengthUsedMeters,
    rollLengthPerUnitCm,
    usedPrintAreaCm2,
    rollAreaConsumedCm2,
    utilizationPercent,
    wastePercent: Math.max(0, 100 - utilizationPercent),
    totalPiecesCount: perUnitPieces.length * quantity,
    piecesPerUnit: perUnitPieces.length,
    packedRects: best.packed,
    overflowPieces,
    linearCostPerCm,
    linearCostPerMeter,
  };
}

export function calculateQuote(
  input: SimulatorInput,
  config: AdminPricingConfig
): QuoteBreakdown {
  const quality: ShirtQuality =
    config.qualities.find((q) => q.id === input.qualityId) ?? config.qualities[0];
  const size: ShirtSizeSpec =
    config.sizes.find((s) => s.code === input.sizeCode) ?? config.sizes[0];
  const quantity = Math.max(1, Math.floor(input.quantity || 1));

  const packing = packDtfRoll(input, config);

  const shirtCost = Math.max(0, quality.baseCost);
  const dtfNetTotal = packing.rollLengthUsedCm * packing.linearCostPerCm;
  const dtfNetCostPerUnit = dtfNetTotal / quantity;

  const lossRate = Math.max(0, config.lossReservePercent) / 100;
  const operationalBasePerUnit = Math.max(0, config.operationalReservePerUnit);

  const addonsCostPerUnit =
    (input.customName.enabled ? Math.max(0, config.addonRates.customNameFee) : 0) +
    (input.customNumber.enabled ? Math.max(0, config.addonRates.customNumberFee) : 0) +
    (input.sleeveLeft.enabled ? Math.max(0, config.addonRates.sleeveFee) : 0) +
    (input.sleeveRight.enabled ? Math.max(0, config.addonRates.sleeveFee) : 0);

  let dtfLossReservePerUnit = 0;
  let productionLossExtraPerUnit = 0;

  if (config.lossApplyMode === 'production') {
    const directSubtotal =
      shirtCost + dtfNetCostPerUnit + operationalBasePerUnit + addonsCostPerUnit;
    productionLossExtraPerUnit = directSubtotal * lossRate;
  } else {
    dtfLossReservePerUnit = dtfNetCostPerUnit * lossRate;
  }

  const dtfCostPerUnit = dtfNetCostPerUnit + dtfLossReservePerUnit;
  const operationalTotalPerUnit =
    operationalBasePerUnit + addonsCostPerUnit + productionLossExtraPerUnit;

  const totalUnitCost = shirtCost + dtfCostPerUnit + operationalTotalPerUnit;

  // Mandatory profit margin formula: PREÇO DE VENDA = CUSTO TOTAL / (1 - margem)
  // Default 40% => divisor = 0.60
  const safeMarginPercent = Math.min(95, Math.max(0, config.profitMarginPercent));
  const marginDivisor = 1 - safeMarginPercent / 100;
  const tableUnitPrice = totalUnitCost / marginDivisor;

  const orderSubtotal = tableUnitPrice * quantity;
  const discountRaw = Math.max(0, input.discountValue || 0);
  const discountAmount =
    input.discountType === 'percent'
      ? Math.min(orderSubtotal, orderSubtotal * (Math.min(100, discountRaw) / 100))
      : Math.min(orderSubtotal, discountRaw);

  const orderTotal = Math.max(0, orderSubtotal - discountAmount);
  const finalUnitPrice = orderTotal / quantity;

  const profitPerUnit = finalUnitPrice - totalUnitCost;
  const totalProfit = profitPerUnit * quantity;
  const effectiveMarginPercent = orderTotal > 0 ? (totalProfit / orderTotal) * 100 : 0;

  return {
    quality,
    size,
    quantity,
    packing,
    shirtCost,
    dtfNetCostPerUnit,
    dtfLossReservePerUnit,
    dtfCostPerUnit,
    operationalBasePerUnit,
    addonsCostPerUnit,
    operationalTotalPerUnit,
    productionLossExtraPerUnit,
    totalUnitCost,
    totalShirtCost: shirtCost * quantity,
    totalDtfCost: dtfCostPerUnit * quantity,
    totalOperationalCost: operationalTotalPerUnit * quantity,
    totalOrderCost: totalUnitCost * quantity,
    targetMarginPercent: safeMarginPercent,
    marginDivisor,
    tableUnitPrice,
    orderSubtotal,
    discountAmount,
    orderTotal,
    finalUnitPrice,
    profitPerUnit,
    totalProfit,
    effectiveMarginPercent,
  };
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(decimals).replace('.', ',')}%`;
}

export function formatCm(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `${Number.isInteger(safe) ? safe : safe.toFixed(decimals).replace('.', ',')} cm`;
}

export function normalizeWhatsAppPhone(rawPhone?: string): string {
  if (!rawPhone) return '';
  const digits = rawPhone.replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return '';
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function formatPhoneBR(rawPhone?: string): string {
  if (!rawPhone) return '';
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  const local = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;
  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return rawPhone;
}

export function buildWhatsAppSummary(
  input: SimulatorInput,
  quote: QuoteBreakdown
): string {
  const prints: string[] = [];
  if (input.front.enabled) {
    prints.push(`• Frente (${input.front.widthCm}×${input.front.heightCm} cm)`);
  }
  if (input.back.enabled) {
    prints.push(`• Costas (${input.back.widthCm}×${input.back.heightCm} cm)`);
  }
  if (input.customName.enabled) {
    const ref = input.customNameText?.trim() ? ` "${input.customNameText.trim()}"` : '';
    prints.push(
      `• Nome personalizado${ref} (${input.customName.widthCm}×${input.customName.heightCm} cm)`
    );
  }
  if (input.customNumber.enabled) {
    const ref = input.customNumberText?.trim() ? ` #${input.customNumberText.trim()}` : '';
    prints.push(
      `• Número${ref} (${input.customNumber.widthCm}×${input.customNumber.heightCm} cm)`
    );
  }
  if (input.sleeveLeft.enabled) {
    prints.push(
      `• Manga esquerda (${input.sleeveLeft.widthCm}×${input.sleeveLeft.heightCm} cm)`
    );
  }
  if (input.sleeveRight.enabled) {
    prints.push(
      `• Manga direita (${input.sleeveRight.widthCm}×${input.sleeveRight.heightCm} cm)`
    );
  }

  const lines = [
    `*ORÇAMENTO COMERCIAL — CONECTA 5.0*`,
    input.customerName?.trim() ? `Cliente: ${input.customerName.trim()}` : null,
    `Malha: *${quote.quality.name}* · Tamanho *${quote.size.code}* (${quote.size.widthCm}×${quote.size.heightCm} cm)`,
    `Quantidade: *${quote.quantity} ${quote.quantity === 1 ? 'unidade' : 'unidades'}*`,
    ``,
    `*Personalização DTF:*`,
    prints.length > 0 ? prints.join('\n') : '• Sem personalização',
    ``,
    `Valor unitário: *${formatBRL(quote.finalUnitPrice)}*`,
    quote.discountAmount > 0 ? `Desconto aplicado: -${formatBRL(quote.discountAmount)}` : null,
    `Total do pedido: *${formatBRL(quote.orderTotal)}*`,
    input.notes?.trim() ? `\nObs.: ${input.notes.trim()}` : null,
  ].filter((x) => x !== null);

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  rawPhone: string | undefined,
  message: string
): string {
  const normalized = normalizeWhatsAppPhone(rawPhone);
  const encoded = encodeURIComponent(message);
  return normalized
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

