export type ShirtSizeCode = 'P' | 'M' | 'G' | 'GG';

export interface ShirtQuality {
  id: string;
  name: string;
  description: string;
  baseCost: number;
}

export interface ShirtSizeSpec {
  code: ShirtSizeCode;
  widthCm: number;
  heightCm: number;
}

export interface PrintAreaConfig {
  enabled: boolean;
  widthCm: number;
  heightCm: number;
}

export interface AddonRates {
  customNameFee: number;
  customNumberFee: number;
  sleeveFee: number;
}

export interface DefaultPrintDimensions {
  front: { widthCm: number; heightCm: number };
  back: { widthCm: number; heightCm: number };
  customName: { widthCm: number; heightCm: number };
  customNumber: { widthCm: number; heightCm: number };
  sleeve: { widthCm: number; heightCm: number };
}

export type LossApplyMode = 'dtf' | 'production';

export interface AdminPricingConfig {
  qualities: ShirtQuality[];
  sizes: ShirtSizeSpec[];
  dtfRollWidthCm: number;
  dtfPurchaseLengthMeters: number;
  dtfPurchaseCost: number;
  applicationMethod: string;
  operationalReservePerUnit: number;
  lossReservePercent: number;
  lossApplyMode: LossApplyMode;
  profitMarginPercent: number;
  addonRates: AddonRates;
  defaultPrints: DefaultPrintDimensions;
  printSpacingCm: number;
}

export type DiscountType = 'percent' | 'fixed';

export interface SimulatorInput {
  qualityId: string;
  sizeCode: ShirtSizeCode;
  quantity: number;
  front: PrintAreaConfig;
  back: PrintAreaConfig;
  customName: PrintAreaConfig;
  customNameText?: string;
  customNumber: PrintAreaConfig;
  customNumberText?: string;
  sleeveLeft: PrintAreaConfig;
  sleeveRight: PrintAreaConfig;
  discountType: DiscountType;
  discountValue: number;
  customerName?: string;
  customerPhone?: string;
  notes?: string;
}

export type PrintPieceKind =
  | 'front'
  | 'back'
  | 'customName'
  | 'customNumber'
  | 'sleeveLeft'
  | 'sleeveRight';

export interface PackedRect {
  id: string;
  kind: PrintPieceKind;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
}

export interface DtfPackingResult {
  rollWidthCm: number;
  rollLengthUsedCm: number;
  rollLengthUsedMeters: number;
  rollLengthPerUnitCm: number;
  usedPrintAreaCm2: number;
  rollAreaConsumedCm2: number;
  utilizationPercent: number;
  wastePercent: number;
  totalPiecesCount: number;
  piecesPerUnit: number;
  packedRects: PackedRect[];
  overflowPieces: string[];
  linearCostPerCm: number;
  linearCostPerMeter: number;
}

export interface QuoteBreakdown {
  quality: ShirtQuality;
  size: ShirtSizeSpec;
  quantity: number;
  packing: DtfPackingResult;
  // Unit costs
  shirtCost: number;
  dtfNetCostPerUnit: number;
  dtfLossReservePerUnit: number;
  dtfCostPerUnit: number;
  operationalBasePerUnit: number;
  addonsCostPerUnit: number;
  operationalTotalPerUnit: number;
  productionLossExtraPerUnit: number;
  totalUnitCost: number;
  // Totals for order
  totalShirtCost: number;
  totalDtfCost: number;
  totalOperationalCost: number;
  totalOrderCost: number;
  // Pricing & Profit
  targetMarginPercent: number;
  marginDivisor: number;
  tableUnitPrice: number;
  orderSubtotal: number;
  discountAmount: number;
  orderTotal: number;
  finalUnitPrice: number;
  profitPerUnit: number;
  totalProfit: number;
  effectiveMarginPercent: number;
}

export interface SavedQuote {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone?: string;
  input: SimulatorInput;
  summary: {
    qualityName: string;
    sizeCode: ShirtSizeCode;
    quantity: number;
    totalUnitCost: number;
    finalUnitPrice: number;
    orderTotal: number;
    totalProfit: number;
    effectiveMarginPercent: number;
    dtfMetersUsed: number;
  };
}
