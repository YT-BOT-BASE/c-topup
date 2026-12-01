export type Package = {
  id: string;
  sku: string;
  name: string;
  nameSi: string;
  diamonds: number | null;
  bonus: number;
  priceLkr: number;
  originalPriceLkr?: number;
  popular?: boolean;
  category: "diamonds" | "membership" | "pass" | "evo";
  description?: string;
  isActive: boolean;
};

export const PACKAGES: Package[] = [
  { id: "p1", sku: "FF_25", name: "25 Diamonds", nameSi: "25 Diamonds", diamonds: 25, bonus: 0, priceLkr: 79, originalPriceLkr: 85, category: "diamonds", isActive: true },
  { id: "p2", sku: "FF_50", name: "50 Diamonds", nameSi: "50 Diamonds", diamonds: 50, bonus: 0, priceLkr: 149, originalPriceLkr: 170, category: "diamonds", isActive: true },
  { id: "p3", sku: "FF_100", name: "100 Diamonds", nameSi: "100 Diamonds", diamonds: 100, bonus: 0, priceLkr: 299, originalPriceLkr: 335, popular: true, category: "diamonds", isActive: true },
  { id: "p4", sku: "FF_210", name: "210 Diamonds", nameSi: "210 Diamonds", diamonds: 210, bonus: 0, priceLkr: 589, originalPriceLkr: 650, category: "diamonds", isActive: true },
  { id: "p5", sku: "FF_310", name: "310 Diamonds", nameSi: "310 Diamonds", diamonds: 310, bonus: 0, priceLkr: 899, originalPriceLkr: 980, popular: true, category: "diamonds", isActive: true },
  { id: "p6", sku: "FF_520", name: "520 Diamonds", nameSi: "520 Diamonds", diamonds: 520, bonus: 0, priceLkr: 1499, originalPriceLkr: 1650, popular: true, category: "diamonds", isActive: true },
  { id: "p7", sku: "FF_1060", name: "1,060 Diamonds", nameSi: "1,060 Diamonds", diamonds: 1060, bonus: 0, priceLkr: 2990, originalPriceLkr: 3250, category: "diamonds", isActive: true },
  { id: "p8", sku: "FF_2180", name: "2,180 Diamonds", nameSi: "2,180 Diamonds", diamonds: 2180, bonus: 0, priceLkr: 5999, originalPriceLkr: 6565, category: "diamonds", isActive: true },
  { id: "p9", sku: "FF_5600", name: "5,600 Diamonds", nameSi: "5,600 Diamonds", diamonds: 5600, bonus: 0, priceLkr: 14899, originalPriceLkr: 16200, category: "diamonds", isActive: true },
  { id: "p10", sku: "FF_WEEKLY_LITE", name: "Weekly Lite", nameSi: "Weekly Lite", diamonds: null, bonus: 0, priceLkr: 119, originalPriceLkr: 130, category: "membership", isActive: true },
  { id: "p11", sku: "FF_WEEKLY", name: "Weekly Membership", nameSi: "Weekly Membership", diamonds: null, bonus: 0, priceLkr: 499, originalPriceLkr: 580, popular: true, category: "membership", isActive: true },
  { id: "p12", sku: "FF_MONTHLY", name: "Monthly Membership", nameSi: "Monthly Membership", diamonds: null, bonus: 0, priceLkr: 2490, originalPriceLkr: 2750, category: "membership", isActive: true },
  { id: "p13", sku: "FF_VIP", name: "VIP Membership", nameSi: "VIP Membership", diamonds: null, bonus: 0, priceLkr: 3180, originalPriceLkr: 3480, category: "membership", isActive: true },
  { id: "p14", sku: "FF_SUPER_VIP", name: "Super VIP", nameSi: "Super VIP", diamonds: null, bonus: 0, priceLkr: 4890, originalPriceLkr: 5220, category: "membership", isActive: true },
  { id: "p15", sku: "FF_LVL6", name: "Level Up Pass - 06", nameSi: "Level Up Pass - 06", diamonds: null, bonus: 0, priceLkr: 109, originalPriceLkr: 120, category: "pass", isActive: true },
  { id: "p16", sku: "FF_LVL30", name: "Level Up Pass - 30", nameSi: "Level Up Pass - 30", diamonds: null, bonus: 0, priceLkr: 299, originalPriceLkr: 330, category: "pass", isActive: true },
  { id: "p17", sku: "FF_EVO_30", name: "30 Day EVO Access", nameSi: "30 Day EVO Access", diamonds: null, bonus: 0, priceLkr: 699, originalPriceLkr: 750, category: "evo", isActive: true },
  { id: "p18", sku: "FF_11500", name: "11,500 Diamonds", nameSi: "11,500 Diamonds", diamonds: 11500, bonus: 0, priceLkr: 28999, originalPriceLkr: 33000, category: "diamonds", isActive: true },
];

export type BankDetails = {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branch: string;
  instructionsSi: string;
  instructionsEn: string;
};

export const BANK_DETAILS: BankDetails = {
  bankName: "BOC BANK",
  accountHolder: "D S S DILUVINDA",
  accountNumber: "0095229259",
  branch: "Ahangama",
  instructionsSi: "ඉහත BOC ගිණුමට මුදල Transfer කර, රිසිට්පත Upload කරන්න. රිසිට්පත Upload කිරීමෙන් ගෙවීම ස්වයංක්‍රීයව තහවුරු නොවේ — Admin විසින් බැංකුව Verify කරයි. වැරදි UID එකට Diamonds ගියොත් ආපසු ගත නොහැක — UID දෙවරක් Check කරන්න.",
  instructionsEn: "Transfer to the BOC account above and upload receipt. Upload does NOT auto-confirm — admin will verify the real bank transaction. Double-check UID before paying — diamonds sent to wrong UID cannot be reversed.",
};

export const BINANCE_PAY = {
  paymentName: "Binance Pay",
  paymentId: "1191726489",
  labelSi: "Binance Pay ID",
  labelEn: "Binance Pay ID",
  instructionsSi: "Binance Pay හරහා 1191726489 ID එකට ගෙවීම කර Screenshot එක Upload කරන්න. Admin Verify කිරීමෙන් පසු Diamonds Credit වේ.",
  instructionsEn: "Pay via Binance Pay to ID 1191726489 and upload the screenshot. Diamonds will be credited after admin verification.",
};

export const PAYMENT_METHODS = [
  { id: "bank" as const, nameSi: "බැංකු හුවමාරුව", nameEn: "Bank Transfer", icon: "🏛️", bank: BANK_DETAILS },
  { id: "binance" as const, nameSi: "Binance Pay", nameEn: "Binance Pay", icon: "🪙", binance: BINANCE_PAY },
];

export type OrderStatus = "PENDING_PAYMENT" | "PAYMENT_VERIFICATION" | "PAYMENT_REJECTED" | "PAID" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED" | "REFUND_PENDING" | "REFUNDED";
export type PaymentStatus = "PENDING" | "VERIFICATION" | "APPROVED" | "REJECTED";
export type PaymentMethodType = "bank" | "binance";

export type Order = {
  orderId: string;
  playerUid: string;
  playerNickname?: string;
  packageId: string;
  packageName: string;
  priceLkr: number;
  totalLkr: number;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  receiptUrl?: string;
};

export function getPackageById(id: string) {
  return PACKAGES.find(p => p.id === id);
}
export function formatLkr(n: number) {
  return `Rs. ${n.toLocaleString("en-LK")}`;
}
