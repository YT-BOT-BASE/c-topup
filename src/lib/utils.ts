export function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function generateOrderId() {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CTP-${rand}-${num}`;
}

// Strict UID validation - mirrors tharustore / Garena logic
export function normalizeUid(input: string): string {
  // Remove all non-digit characters (spaces, dashes, etc.) and trim
  return input.replace(/\D/g, "").trim();
}

export function isValidUid(uid: string) {
  const cleaned = normalizeUid(uid);
  // 8-12 digits, must not start with 0, all digits
  if (!/^\d{8,12}$/.test(cleaned)) return false;
  if (cleaned.startsWith("0")) return false;
  return true;
}

export function getUidError(uid: string, locale: "si" | "en" = "si"): string | null {
  const raw = uid.trim();
  if (!raw) return locale === "si" ? "UID එක ඇතුළත් කරන්න" : "Please enter UID";
  const cleaned = normalizeUid(uid);
  if (cleaned.length === 0) return locale === "si" ? "UID එක ඉලක්කම් පමණයි" : "UID must be digits only";
  if (cleaned.length < 8) return locale === "si" ? "UID එක ඉතා කෙටියි (8-12 ඉලක්කම්)" : "UID too short (8-12 digits)";
  if (cleaned.length > 12) return locale === "si" ? "UID එක ඉතා දිගයි (8-12 ඉලක්කම්)" : "UID too long (8-12 digits)";
  if (cleaned.startsWith("0")) return locale === "si" ? "UID එක 0 න් ආරම්භ විය නොහැක" : "UID cannot start with 0";
  if (!/^\d+$/.test(cleaned)) return locale === "si" ? "UID එකේ ඉලක්කම් පමණක් ඇතුළත් කරන්න" : "UID must contain digits only";
  return null;
}

// Mock UID verification — simulates real Garena API lookup
// In production this calls supplier adapter / Garena verification endpoint
export async function mockVerifyUid(uid: string): Promise<{ valid: boolean; nickname?: string; region?: string }> {
  await new Promise(r => setTimeout(r, 750));
  const cleaned = normalizeUid(uid);
  if (!isValidUid(cleaned)) return { valid: false };
  // Fail patterns that simulate invalid / not-found UIDs (like tharustore)
  if (cleaned.endsWith("000") || cleaned.endsWith("0000")) return { valid: false };
  if (/^(\d)\1{7,}$/.test(cleaned)) return { valid: false }; // all same digit like 11111111
  // deterministic mock nickname based on UID — mimics Garena display
  const names = ["CobraSL", "NinjaLK", "DemonFF", "SlayerOP", "TitanPro", "GamerSL", "ShadowX", "AlokFan", "HayatoLK", "MocoSL"];
  const idx = parseInt(cleaned.slice(-3)) % names.length;
  const suffix = cleaned.slice(-4);
  // Region detection mock: SG server for LK (9-11 digits typically SG)
  const region = cleaned.length >= 9 ? "SG" : "SG";
  return { valid: true, nickname: `${names[idx]}_${suffix}`, region };
}
