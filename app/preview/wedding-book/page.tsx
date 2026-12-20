import type { Metadata } from "next";
import { WeddingBookExperience } from "@/components/invitations/experience/wedding-book-experience";

export const metadata: Metadata = {
  title: "Wedding Book Preview · Sznly",
  description: "A sample preview of the Sznly Wedding invitation opening experience.",
  robots: { index: false, follow: false },
};

/** Public, data-free showcase so the interaction can be reviewed before hosted invitation data is provisioned. */
export default function WeddingBookPreviewPage() {
  return (
    <main className="min-h-screen bg-[#211827] px-4 py-8 text-[#f7f2ec] sm:py-12">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[.62rem] font-semibold uppercase tracking-[.28em] text-[#d9bca7]">
          Sznly · Live experience preview
        </p>
        <h1 className="mt-3 font-serif text-2xl font-normal sm:text-3xl">Wedding book opening</h1>
        <p className="mt-2 text-sm text-white/60">Sample invitation content · Preview only</p>
      </div>
      <div className="mx-auto mt-6 max-w-3xl overflow-hidden rounded-[1.5rem] border border-[#d9bca7]/25 shadow-2xl shadow-black/20">
        <WeddingBookExperience
          title="The wedding of"
          partnerName="Avery & Jordan"
          welcomeMessage="With our families, we would be delighted to have you with us as we begin this new chapter together."
          eventDate="2027-05-15T12:00:00.000Z"
          timeZone="Asia/Karachi"
          eventName="Wedding celebration"
        />
      </div>
      <p className="mx-auto mt-6 max-w-xl text-center text-xs leading-6 text-white/45">
        This is a demonstration with sample names and date. Published invitations use each host's own saved details.
      </p>
    </main>
  );
}
