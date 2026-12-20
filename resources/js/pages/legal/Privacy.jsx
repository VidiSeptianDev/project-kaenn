export default function Privacy() {
  return (
    <div className="container py-16 max-w-[800px] flex flex-col gap-8">
      <div>
        <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#5A6160] uppercase">Legal</span>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-black mt-2">Privacy Policy</h1>
        <p className="text-sm text-[#5A6160] mt-1">Last updated: December 20, 2026</p>
      </div>

      <div className="w-full h-[1px] bg-[#E5E7EB]" />

      <div className="flex flex-col gap-6 text-[15px] leading-[24px] text-[#1A1A1A]">
        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">1. Data We Collect</h2>
          <p>
            Project Kaenn does not use checkout accounts or payment gateways on the site. We only receive information you voluntarily share when contacting us on WhatsApp (such as your name, phone number, and project inquiry details).
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">2. How We Use It</h2>
          <p>
            Your information is used strictly to communicate about listings, confirm payment, deliver purchased source code, and handle basic post-delivery support.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">3. No Third-Party Selling</h2>
          <p>
            We do not sell, rent, or share your contact details with third parties for marketing purposes.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-bold text-lg text-black">4. Data Retention</h2>
          <p>
            You may request deletion of your inquiry history or contact details from our direct records at any time by messaging us on WhatsApp (+62 877-9013-0031).
          </p>
        </section>
      </div>
    </div>
  );
}
