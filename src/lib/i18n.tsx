"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

export type Locale = "si" | "en";

const dictionaries = {
  si: {
    nav: { home: "මුල් පිටුව", topup: "ටොප් අප්", orders: "මගේ ඇණවුම්", track: "ඇණවුම නිරීක්ෂණය", contact: "අප අමතන්න", login: "පිවිසෙන්න", register: "ලියාපදිංචි වන්න", logout: "පිටවන්න", admin: "පරිපාලක" },
    hero: {
      badge: "ශ්‍රී ලංකාවේ විශ්වාසනීයම Top-Up Store එක",
      title1: "Free Fire Diamonds",
      title2: "ක්ෂණිකව ලබාගන්න",
      subtitle: "ඔබේ Player UID එකෙන් පමණක් — ලාබම මිලට, ආරක්ෂිතව, තත්පර 2න් ස්වයංක්‍රීයව.",
      cta: "දැන් Diamonds ගන්න",
      cta2: "මිල බලන්න",
      trusted: "10,000+ විශ්වාසවන්ත ක්‍රීඩකයින්",
      delivery: "තත්පර 2 ස්වයංක්‍රීය Delivery",
      secure: "100% ආරක්ෂිත ගෙවීම්",
      support: "24/7 සහාය",
    },
    packages: {
      title: "ජනප්‍රිය පැකේජ",
      subtitle: "වඩාත්ම ලාබම මිල — C TOPUP වෙතින් පමණක්",
      popular: "ජනප්‍රිය",
      select: "තෝරන්න",
      lkr: "රු.",
      diamonds: "Diamonds",
      membership: "Membership",
      weeklyLite: "Weekly Lite",
      weekly: "Weekly Membership",
      monthly: "Monthly Membership",
      levelup: "Level Up Pass",
      evo: "EVO Access",
    },
    how: {
      title: "කොහොමද වැඩ කරන්නේ?",
      s1t: "UID එක ඇතුළත් කරන්න",
      s1d: "ඔබේ Free Fire Player UID එක ඇතුළත් කර Verify කරන්න.",
      s2t: "පැකේජය තෝරන්න",
      s2d: "ඔබට අවශ්‍ය Diamond පැකේජය තෝරන්න.",
      s3t: "ගෙවීම කරන්න",
      s3d: "BOC බැංකුව හෝ Binance Pay හරහා ගෙවා රිසිට්පත Upload කරන්න.",
      s4t: "Diamonds ලබාගන්න",
      s4d: "Admin විසින් Verify කර Diamonds ඔබේ Account එකට එවයි.",
    },
    why: {
      title: "ඇයි C TOPUP ?",
      r1t: "ලාබම මිල",
      r1d: "ශ්‍රී ලංකාවේ අඩුම මිල සහතිකයි. තොග මිලටත් වඩා ලාබයි.",
      r2t: "ක්ෂණික Delivery",
      r2d: "ගෙවීම Verify වූ වහාම Manual / Auto Delivery.",
      r3t: "100% ආරක්ෂිත",
      r3d: "Garena Password එක කිසිවිටෙකත් අසන්නේ නැත. UID පමණයි.",
      r4t: "24/7 සහාය",
      r4d: "WhatsApp & Telegram හරහා ඕනෑම වේලාවක සහාය.",
    },
    checkout: {
      title: "Checkout",
      uid: "Player UID",
      uidPlaceholder: "උදා: 1234567890",
      uidError: "UID එක 8-12 ඉලක්කම් විය යුතුයි, 0 න් පටන් ගත නොහැක",
      uidHint: "Free Fire Profile එකේ UID Copy කර Paste කරන්න — Space/Dash නැතුව",
      nickname: "Player නම",
      verify: "Verify",
      verifying: "Verifying...",
      verified: "Verified ✓",
      notFound: "UID එක හමු නොවුණි — නැවත උත්සාහ කරන්න",
      needVerify: "UID එක Verify කරන්න",
      paste: "Paste",
      clear: "Clear",
      selectPackage: "පැකේජය තෝරන්න",
      review: "ඇණවුම සමාලෝචනය",
      bankTitle: "ගෙවීම් ක්‍රමය",
      bankTab: "බැංකුව",
      binanceTab: "Binance Pay",
      paymentMethod: "Payment Method",
      bankDetails: "බැංකු තොරතුරු",
      binanceDetails: "Binance Pay තොරතුරු",
      uploadReceipt: "රිසිට්පත / Screenshot Upload කරන්න",
      uploadHint: "JPG, PNG, WEBP, PDF — උපරිම 5MB",
      submitOrder: "ඇණවුම තහවුරු කරන්න",
      orderSuccess: "ඇණවුම සාර්ථකයි!",
      orderId: "ඇණවුම් අංකය",
      trackHint: "මෙම අංකයෙන් ඔබේ ඇණවුම Track කළ හැක",
      total: "මුළු මුදල",
      copy: "Copy",
      copied: "Copied!",
      warnings: "⚠️ UID වැරදි නම් Diamonds වෙනත් Account එකකට යයි — දෙවරක් Check කරන්න!",
    },
    track: { title: "ඇණවුම නිරීක්ෂණය", placeholder: "ඇණවුම් අංකය ඇතුළත් කරන්න (උදා: CTP-...)", btn: "සොයන්න", notFound: "ඇණවුම හමු නොවුණි" },
    admin: { title: "පරිපාලක පුවරුව", orders: "ඇණවුම්", packages: "පැකේජ", payments: "ගෙවීම්", customers: "ගනුදෙනුකරුවන්", settings: "සැකසුම්", bank: "බැංකු තොරතුරු", totalOrders: "මුළු ඇණවුම්", today: "අද ඇණවුම්", pending: "Pending", completed: "Completed", sales: "මුළු විකුණුම්" },
    footer: { tagline: "ඔබේ විශ්වාසනීය Gaming Top-Up Store එක", rights: "සියලු හිමිකම් ආරක්ෂිතයි.", quick: "ඉක්මන් සබැඳි", support: "සහාය", legal: "නීතිමය", terms: "නියමයන්", privacy: "පෞද්ගලිකත්වය", refund: "මුදල් ආපසු", contact: "විමසීම්" },
    common: { loading: "පූරණය වෙමින්...", error: "දෝෂයක්", success: "සාර්ථකයි", cancel: "අවලංගු", save: "සුරකින්න", edit: "සංස්කරණය", delete: "මකන්න", search: "සොයන්න", whatsapp: "WhatsApp", telegram: "Telegram" },
  },
  en: {
    nav: { home: "Home", topup: "Top-Up", orders: "My Orders", track: "Track Order", contact: "Contact Us", login: "Login", register: "Register", logout: "Logout", admin: "Admin" },
    hero: {
      badge: "Sri Lanka's Most Trusted Top-Up Store",
      title1: "Free Fire Diamonds",
      title2: "Instant Delivery",
      subtitle: "Top up with just your Player UID — cheapest price, 100% secure, 2-second automated delivery.",
      cta: "Buy Diamonds Now",
      cta2: "View Prices",
      trusted: "10,000+ Trusted Gamers",
      delivery: "2-Second Auto Delivery",
      secure: "100% Secure Payments",
      support: "24/7 Support",
    },
    packages: {
      title: "Popular Packages",
      subtitle: "Cheapest rates in Sri Lanka — only at C TOPUP",
      popular: "Popular",
      select: "Select",
      lkr: "Rs.",
      diamonds: "Diamonds",
      membership: "Membership",
      weeklyLite: "Weekly Lite",
      weekly: "Weekly Membership",
      monthly: "Monthly Membership",
      levelup: "Level Up Pass",
      evo: "EVO Access",
    },
    how: {
      title: "How It Works",
      s1t: "Enter UID",
      s1d: "Enter your Free Fire Player UID and verify.",
      s2t: "Choose Package",
      s2d: "Select your desired diamond package.",
      s3t: "Pay",
      s3d: "Pay via BOC Bank or Binance Pay & upload receipt.",
      s4t: "Get Diamonds",
      s4d: "Admin verifies & diamonds credited to your account.",
    },
    why: {
      title: "Why C TOPUP?",
      r1t: "Cheapest Price",
      r1d: "Guaranteed lowest price in Sri Lanka. Cheaper than wholesale.",
      r2t: "Instant Delivery",
      r2d: "Manual / Auto delivery immediately after verification.",
      r3t: "100% Secure",
      r3d: "We never ask your Garena password. UID only.",
      r4t: "24/7 Support",
      r4d: "Support via WhatsApp & Telegram anytime.",
    },
    checkout: {
      title: "Checkout",
      uid: "Player UID",
      uidPlaceholder: "e.g. 1234567890",
      uidError: "UID must be 8-12 digits, cannot start with 0",
      uidHint: "Copy UID from Free Fire profile — paste without spaces/dashes",
      nickname: "Player Nickname",
      verify: "Verify",
      verifying: "Verifying...",
      verified: "Verified ✓",
      notFound: "UID not found — please try again",
      needVerify: "Please verify UID",
      paste: "Paste",
      clear: "Clear",
      selectPackage: "Select Package",
      review: "Review Order",
      bankTitle: "Payment Method",
      bankTab: "Bank",
      binanceTab: "Binance Pay",
      paymentMethod: "Payment Method",
      bankDetails: "Bank Details",
      binanceDetails: "Binance Pay Details",
      uploadReceipt: "Upload Receipt / Screenshot",
      uploadHint: "JPG, PNG, WEBP, PDF — max 5MB",
      submitOrder: "Confirm Order",
      orderSuccess: "Order Successful!",
      orderId: "Order ID",
      trackHint: "Track your order with this ID",
      total: "Total Amount",
      copy: "Copy",
      copied: "Copied!",
      warnings: "⚠️ Double-check UID — diamonds sent to wrong UID cannot be recovered!",
    },
    track: { title: "Track Order", placeholder: "Enter Order ID (e.g. CTP-...)", btn: "Track", notFound: "Order not found" },
    admin: { title: "Admin Dashboard", orders: "Orders", packages: "Packages", payments: "Payments", customers: "Customers", settings: "Settings", bank: "Bank Details", totalOrders: "Total Orders", today: "Today's Orders", pending: "Pending", completed: "Completed", sales: "Total Sales" },
    footer: { tagline: "Your Trusted Gaming Top-Up Store", rights: "All rights reserved.", quick: "Quick Links", support: "Support", legal: "Legal", terms: "Terms", privacy: "Privacy", refund: "Refund", contact: "Contact" },
    common: { loading: "Loading...", error: "Error", success: "Success", cancel: "Cancel", save: "Save", edit: "Edit", delete: "Delete", search: "Search", whatsapp: "WhatsApp", telegram: "Telegram" },
  },
};

type Dict = typeof dictionaries.si;

const LangContext = createContext<{
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
}>({ locale: "si", setLocale: () => {}, t: dictionaries.si });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("si");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = (localStorage.getItem("c-topup-lang") as Locale) || (document.cookie.match(/c-topup-lang=(si|en)/)?.[1] as Locale);
    if (saved) setLocaleState(saved);
    setMounted(true);
  }, []);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("c-topup-lang", l);
    document.cookie = `c-topup-lang=${l}; path=/; max-age=31536000`;
  };

  const t = dictionaries[locale];

  if (!mounted) return <div className="min-h-screen bg-[#05010d]" />;

  return <LangContext.Provider value={{ locale, setLocale, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
