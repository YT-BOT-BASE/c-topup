// Supplier Adapter — modular for future auto delivery
export type VerifyResult = { valid: boolean; nickname?: string };
export type SubmitResult = { supplierTxId: string; status: "processing" | "completed" | "failed"; raw?: unknown };

export interface SupplierAdapter {
  name: string;
  verifyPlayer(uid: string): Promise<VerifyResult>;
  submitOrder(params: { uid: string; packageSku: string; orderId: string }): Promise<SubmitResult>;
  checkStatus(supplierTxId: string): Promise<string>;
  getBalance?(): Promise<number | null>;
}

export class ManualSupplier implements SupplierAdapter {
  name = "Manual";
  async verifyPlayer(uid: string): Promise<VerifyResult> {
    // local mock — no external call
    const { mockVerifyUid } = await import("./utils");
    return mockVerifyUid(uid);
  }
  async submitOrder(): Promise<SubmitResult> {
    // Manual means admin will fulfill
    return { supplierTxId: `MANUAL-${Date.now()}`, status: "processing" };
  }
  async checkStatus(): Promise<string> {
    return "processing";
  }
}

export class MockSupplier implements SupplierAdapter {
  name = "MockAuto";
  async verifyPlayer(uid: string): Promise<VerifyResult> {
    const { mockVerifyUid } = await import("./utils");
    return mockVerifyUid(uid);
  }
  async submitOrder(params: { uid: string; packageSku: string; orderId: string }): Promise<SubmitResult> {
    await new Promise(r => setTimeout(r, 500));
    // 90% success simulation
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

// Factory
export function getSupplierAdapter(mode: string = process.env.SUPPLIER_MODE || "manual"): SupplierAdapter {
  if (mode === "mock") return new MockSupplier();
  return new ManualSupplier();
}

// Future: MatrixSupplier, SmileOneSupplier, etc. would implement same interface
// and read apiBaseUrl/apiKeyEncrypted from Supplier table.
