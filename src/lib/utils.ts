export function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function generateOrderId() {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CTP-${rand}-${num}`;
}

export function isValidUid(uid: string) {
  return /^\d{8,12}$/.test(uid.trim());
}

// Mock UID verification — simulates API; real would call supplier adapter
export async function mockVerifyUid(uid: string): Promise<{ valid: boolean; nickname?: string }> {
  await new Promise(r => setTimeout(r, 800));
  if (!isValidUid(uid)) return { valid: false };
  // deterministic mock nickname
  const names = ["CobraSL", "NinjaLK", "DemonFF", "SlayerOP", "TitanPro", "GamerSL", "ShadowX"];
  const idx = parseInt(uid.slice(-2)) % names.length;
  // fail for UIDs ending with 000
  if (uid.endsWith("000")) return { valid: false };
  return { valid: true, nickname: `${names[idx]}_${uid.slice(-3)}` };
}
