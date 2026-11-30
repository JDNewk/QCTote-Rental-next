import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | QC Tote Rental",
  description: "Privacy information for QC Tote Rental website forms and the private Google Search Console integration.",
};

export default function PrivacyPage() {
  return (
    <main className="bg-slate-50 px-6 py-12 text-slate-800">
      <article className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow-sm sm:p-10">
        <p className="text-sm font-bold uppercase tracking-widest text-lime-600">QC Tote Rental</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950">Privacy Policy</h1>
        <p className="mt-3 text-sm text-slate-500">Last updated: November 29, 2026</p>

        <div className="mt-8 space-y-8 leading-7">
          <section>
            <h2 className="text-2xl font-black text-slate-950">Information you provide</h2>
            <p className="mt-3">When you use the QC Tote Rental contact form, you provide your name, email address, and message.</p>
            <p className="mt-3">When you submit a reservation request, you may provide your name, email address, phone number, delivery address, delivery and pickup towns, requested delivery and pickup dates, selected tote package, optional dolly choice, and confirmations related to the rental agreement and payment-method authorization.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-950">How website submissions are used</h2>
            <p className="mt-3">Contact information is used to receive and respond to messages. Reservation information is used to review the request, communicate about availability and service details, and handle the requested reservation.</p>
            <p className="mt-3">The website uses Resend to transmit contact and reservation notifications by email to QC Tote Rental. Those submissions may therefore also be retained in the email systems used to send and receive the messages. QC Tote Rental does not promise a specific retention period in this policy.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-950">Google Search Console data</h2>
            <p className="mt-3">QC Tote Rental uses a private administrative integration with Google Search Console to evaluate and improve qctoterentals.com. The integration requests read-only Search Console access.</p>
            <p className="mt-3">Authorized administrators may retrieve search-performance information such as queries, pages, clicks, impressions, click-through rate, and average position. This information is used internally for website and content research, article planning, quality improvement, and performance review.</p>
            <p className="mt-3">Selected Search Console evidence and historical evidence snapshots may be stored in the QC Tote Rental application database so that current performance can be reviewed against earlier research. The integration does not require permission to modify Search Console data.</p>
            <p className="mt-3">OAuth client credentials and authorization tokens are handled as server-side configuration and are not intended to be exposed to public website visitors. QC Tote Rental does not sell Google Search Console user data or use it for advertising.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-950">Service providers</h2>
            <p className="mt-3">QC Tote Rental uses service providers to operate the website and its administrative tools. Information is shared with those providers only as needed for the functions described in this policy, such as transmitting website-form email notifications or operating the website and its private administrative features.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-950">Questions, corrections, or deletion requests</h2>
            <p className="mt-3">For privacy questions, or to ask about information you have submitted to QC Tote Rental, contact <a className="font-bold text-blue-700 underline hover:text-blue-600" href="mailto:info@qctoterentals.com">info@qctoterentals.com</a>. Requests will be handled as appropriate for the information and systems involved.</p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-950">Policy updates</h2>
            <p className="mt-3">This policy may be updated when QC Tote Rental changes how the website or its administrative integrations handle information. The current version will be posted on this page.</p>
          </section>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <Link href="/" className="font-bold text-blue-700 hover:text-blue-600">Return to QC Tote Rental</Link>
        </div>
      </article>
    </main>
  );
}
