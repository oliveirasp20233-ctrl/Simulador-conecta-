import { AdminPricingConfig, SimulatorInput } from '../types/pricing';

export const DEFAULT_ADMIN_CONFIG: AdminPricingConfig = {
  qualities: [
    {
      id: '30-1',
      name: '30.1',
      description: 'Malha penteada 100% algodão fio 30.1 tradicional',
      baseCost: 18.0,
    },
    {
      id: 'cotton',
      name: 'Cotton',
      description: 'Malha encorpada com toque macio e caimento estruturado',
      baseCost: 23.0,
    },
    {
      id: 'oversized',
      name: 'Oversized',
      description: 'Modelagem ampla streetwear em gramatura elevada',
      baseCost: 29.0,
    },
    {
      id: 'pima-jersey',
      name: 'PIMA JERSEY',
      description: 'Algodão Pima peruano premium de fibra extralonga',
      baseCost: 39.0,
    },
  ],
  sizes: [
    { code: 'P', widthCm: 52, heightCm: 68 },
    { code: 'M', widthCm: 55, heightCm: 70 },
    { code: 'G', widthCm: 57, heightCm: 72 },
    { code: 'GG', widthCm: 59, heightCm: 74 },
  ],
  dtfRollWidthCm: 58,
  dtfPurchaseLengthMeters: 2,
  dtfPurchaseCost: 58.0,
  applicationMethod: 'Prensa térmica própria',
  operationalReservePerUnit: 5.0,
  lossReservePercent: 20,
  lossApplyMode: 'dtf',
  profitMarginPercent: 40,
  addonRates: {
    customNameFee: 3.0,
    customNumberFee: 3.0,
    sleeveFee: 2.5,
  },
  defaultPrints: {
    front: { widthCm: 28, heightCm: 35 },
    back: { widthCm: 28, heightCm: 38 },
    customName: { widthCm: 24, heightCm: 7 },
    customNumber: { widthCm: 16, heightCm: 22 },
    sleeve: { widthCm: 9, heightCm: 9 },
  },
  printSpacingCm: 0,
};

export const DEFAULT_SIMULATOR_INPUT: SimulatorInput = {
  qualityId: '30-1',
  sizeCode: 'M',
  quantity: 10,
  front: {
    enabled: true,
    widthCm: 28,
    heightCm: 35,
  },
  back: {
    enabled: true,
    widthCm: 28,
    heightCm: 38,
  },
  customName: {
    enabled: false,
    widthCm: 24,
    heightCm: 7,
  },
  customNameText: 'SILVA',
  customNumber: {
    enabled: false,
    widthCm: 16,
    heightCm: 22,
  },
  customNumberText: '10',
  sleeveLeft: {
    enabled: false,
    widthCm: 9,
    heightCm: 9,
  },
  sleeveRight: {
    enabled: false,
    widthCm: 9,
    heightCm: 9,
  },
  discountType: 'percent',
  discountValue: 0,
  customerName: '',
  customerPhone: '',
  notes: '',
};

export const PRINT_PRESETS = [
  { label: 'Escudo / Peito (10 × 10 cm)', widthCm: 10, heightCm: 10 },
  { label: 'Bolso / Logo (12 × 12 cm)', widthCm: 12, heightCm: 12 },
  { label: 'A4 Vertical (21 × 29,7 cm)', widthCm: 21, heightCm: 29.7 },
  { label: 'Padrão Frente (28 × 35 cm)', widthCm: 28, heightCm: 35 },
  { label: 'Padrão Costas (28 × 38 cm)', widthCm: 28, heightCm: 38 },
  { label: 'A3 Full (29,7 × 42 cm)', widthCm: 29.7, heightCm: 42 },
];
