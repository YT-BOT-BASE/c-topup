export default function PrivacyPage(){
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-black text-white">Privacy Policy</h1>
      <div className="mt-6 glass rounded-2xl p-6 text-sm leading-relaxed text-white/70 space-y-3">
        <p>We collect only: Player UID, nickname, order details, receipt image, contact if you register.</p>
        <p>Receipts are stored securely and never shared. We never collect Garena passwords.</p>
        <p>Data is used only for order fulfillment and support. Audit logs retained for security.</p>
        <p>Contact to request data deletion: support@ctopup.lk</p>
      </div>
    </div>
  );
}
