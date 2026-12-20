export default function License() {
  return (
    <div className="container py-16 max-w-[800px] flex flex-col gap-8">
      <div>
        <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#5A6160] uppercase">Legal</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-black mt-2">1-of-1 License & IP Transfer Policy</h1>
        <p className="text-sm text-[#5A6160] mt-1">Last updated: December 20, 2026</p>
      </div>

      <div className="w-full h-[1px] bg-[#E5E7EB]" />

      <div className="flex flex-col gap-6 text-[15px] leading-[24px] text-[#1A1A1A]">
        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">1. Exclusive Ownership</h2>
          <p>
            Upon full payment and delivery, ownership of Project Kaenn's original source code and design for that specific listing transfers exclusively to the buyer. The listing will not be resold by Project Kaenn to any other party.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">2. Full Freedom of Use</h2>
          <p>
            Buyers are free to modify, rebrand, deploy, use for personal or client/commercial projects, or even transfer/resell the purchased project without restriction.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">3. Portfolio Rights (Retained)</h2>
          <p>
            Project Kaenn retains the right to display screenshots, descriptions, and non-interactive visual previews of completed projects solely for portfolio and archive purposes. Source code and private credentials will never be exposed.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">4. Third-Party Assets & Dependencies</h2>
          <p>
            This transfer covers only original code and assets created by Project Kaenn. Open-source libraries (e.g., React, Tailwind CSS, Vite), third-party fonts, and placeholder images remain governed by their respective licenses. Buyers are encouraged to replace placeholder media before public launch.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">5. Delivery "As-Is" & Support Scope</h2>
          <p>
            Projects are delivered as-is based on the demonstrated preview. Minor assistance with initial delivery issues may be provided, but custom features, redesigns, hosting setup, or ongoing maintenance are outside the purchase price unless agreed separately.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">6. Limitation of Liability</h2>
          <p>
            Project Kaenn is not liable for any downtime, security issues, data loss, or business damages occurring after the project is modified, deployed, or operated by the buyer.
          </p>
        </section>
      </div>
    </div>
  );
}
