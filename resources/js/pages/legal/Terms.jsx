export default function Terms() {
  return (
    <div className="container py-16 max-w-[800px] flex flex-col gap-8">
      <div>
        <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#5A6160] uppercase">Legal</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-black mt-2">Terms of Service</h1>
        <p className="text-sm text-[#5A6160] mt-1">Last updated: December 20, 2026</p>
      </div>

      <div className="w-full h-[1px] bg-[#E5E7EB]" />

      <div className="flex flex-col gap-6 text-[15px] leading-[24px] text-[#1A1A1A]">
        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">1. Overview</h2>
          <p>
            Project Kaenn is a curated vault of 1-of-1 digital web projects and templates. All listings are showcase-only; final inquiries and purchases are handled directly via WhatsApp (+62 877-9013-0031).
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">2. One-of-One Availability</h2>
          <p>
            Each project is sold strictly on a first-paid, first-served basis. Unpaid inquiries or chats do not reserve a listing. Once payment is confirmed, the project is permanently delisted from active sale.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">3. Delivery Process</h2>
          <p>
            Upon payment confirmation, Project Kaenn will deliver the complete source code package (e.g., repository access or compressed archive) via the agreed channel in WhatsApp.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">4. User Conduct</h2>
          <p>
            You agree not to scrape, copy, or misrepresent Project Kaenn's active listings, branding, or live demo previews prior to purchase.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">5. Contact & Updates</h2>
          <p>
            Project Kaenn may update these terms at any time. For questions regarding any listing or order, contact us via WhatsApp at +62 877-9013-0031.
          </p>
        </section>
      </div>
    </div>
  );
}
