export default function Refund() {
  return (
    <div className="container py-16 max-w-[800px] flex flex-col gap-8">
      <div>
        <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#5A6160] uppercase">Legal</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-black mt-2">Refund Policy</h1>
        <p className="text-sm text-[#5A6160] mt-1">Last updated: December 20, 2026</p>
      </div>

      <div className="w-full h-[1px] bg-[#E5E7EB]" />

      <div className="flex flex-col gap-6 text-[15px] leading-[24px] text-[#1A1A1A]">
        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">1. All Sales Are Final</h2>
          <p>
            Because all products are digital, non-returnable source code packages delivered exclusively on a 1-of-1 basis, purchases are strictly non-refundable once the source code or repository access has been delivered.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">2. Pre-Purchase Verification</h2>
          <p>
            Buyers are encouraged to inspect the live demo, tech stack, and listing details carefully—and ask any questions via WhatsApp—before confirming payment.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">3. Corrupted or Missing Files</h2>
          <p>
            If the delivered archive is missing promised core files or fails to match the listed preview, contact us via WhatsApp (+62 877-9013-0031) within 48 hours of delivery so we can promptly re-send or resolve the issue.
          </p>
        </section>
      </div>
    </div>
  );
}
