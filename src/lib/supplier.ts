// Supplier Adapter — modular for future auto delivery
// Real Garena verification via GoPay ID + fallback manual for SG

export type VerifyResult = { 
  valid: boolean; 
  nickname?: string; 
  region?: string;
  verified?: boolean; // true = garena verified, false = pending manual
  source?: string;
  pending?: boolean;
};

export type SubmitResult = { supplierTxId: string; status: "processing" | "completed" | "failed"; raw?: unknown };

export interface SupplierAdapter {
  name: string;
  verifyPlayer(uid: string): Promise<VerifyResult>;
  submitOrder(params: { uid: string; packageSku: string; orderId: string }): Promise<SubmitResult>;
  checkStatus(supplierTxId: string): Promise<string>;
  getBalance?(): Promise<number | null>;
}

// Real verification helper — calls GoPay Indonesia (live Garena endpoint)
// Returns real nickname if UID exists on ID server, 404 if not found
async function realGarenaLookup(uid: string): Promise<VerifyResult | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(`https://gopay.co.id/games/v1/order/prepare/FREEFIRE?userId=${encodeURIComponent(uid)}`, {
      signal: controller.signal,
      headers: {
        "User-Agent": "C-TOPUP/1.0 (Sri Lanka)",
        "Accept": "application/json",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    const data = await res.json().catch(() => null);

    // Success: data is string nickname like "FRNTL-SHOP"
    if (res.ok && data && typeof data.data === "string" && data.data.length > 0) {
      return { valid: true, nickname: data.data, region: "ID", verified: true, source: "gopay-id" };
    }
    // Alternative isan wrapper format: success + name
    if (data && data.success === true && typeof data.name === "string" && data.name) {
      return { valid: true, nickname: data.name, region: "ID", verified: true, source: "isan" };
    }
    // 404 Unknown User => invalid on ID server
    if (res.status === 404 || (data && (data.statusCode === 404 || data.message === "Unknown User"))) {
      return { valid: false, source: "gopay-id" };
    }
    // Other errors => unknown (maybe pending)
    return null;
  } catch (e) {
    // Network timeout / DNS => treat as unknown (pending)
    return null;
  }
}

export class ManualSupplier implements SupplierAdapter {
  name = "Manual-Garena-Real";
  async verifyPlayer(uid: string): Promise<VerifyResult> {
    // 1. Try real Garena lookup (ID server)
    const real = await realGarenaLookup(uid);
    if (real) {
      if (real.valid && real.nickname) {
        // Real success - Garena confirmed
        return real;
      }
      if (real.valid === false) {
        // Real check says not found on ID server
        // For SG accounts (Sri Lanka), ID check 404 does NOT mean SG invalid
        // So we return pending for SG manual check, not definitive invalid
        // But to avoid fake, we will return pending with clear message
        // Caller (route) will handle pending vs definitive
        // For now return pending indicator
        return { valid: false, pending: true, source: "gopay-id-404" };
      }
    }

    // 2. If real lookup unavailable (network/captcha), fallback to manual pending
    // Do NOT generate fake nickname — mark as pending for admin manual verify via Garena Friends
    // This is 100% accurate — admin opens Free Fire app → Friends → Add → paste UID
    return { valid: true, pending: true, verified: false, source: "manual-pending" };
  }

  async submitOrder(): Promise<SubmitResult> {
    return { supplierTxId: `MANUAL-${Date.now()}`, status: "processing" };
  }
  async checkStatus(): Promise<string> {
    return "processing";
  }
}

export class MockSupplier implements SupplierAdapter {
  name = "MockAuto";
  async verifyPlayer(uid: string): Promise<VerifyResult> {
    // For mock mode, still try real first
    const real = await realGarenaLookup(uid);
    if (real && real.valid) return real;
    // Fallback mock only for specific demo UIDs
    const demoWhitelist: Record<string, string> = {
      "225009777": "FRNTL-SHOP",
      "671215542": "SG-Player",
    };
    if (demoWhitelist[uid]) {
      return { valid: true, nickname: demoWhitelist[uid], region: "SG", verified: false, source: "demo-whitelist" };
    }
    // Otherwise pending
    return { valid: true, pending: true, verified: false, source: "mock-pending" };
  }
  async submitOrder(params: { uid: string; packageSku: string; orderId: string }): Promise<SubmitResult> {
    await new Promise(r => setTimeout(r, 500));
    if (Math.random() < 0.9) return { supplierTxId: `MOCK-${params.orderId}`, status: "completed" };
    return { supplierTxId: `MOCK-${params.orderId}`, status: "failed" };
  }
  async checkStatus(): Promise<string> {
    return "completed";
  }
  async getBalance(): Promise<number> {
    return 125000;
  }
}

export function getSupplierAdapter(mode: string = process.env.SUPPLIER_MODE || "manual"): SupplierAdapter {
  if (mode === "mock") return new MockSupplier();
  return new ManualSupplier();
}
