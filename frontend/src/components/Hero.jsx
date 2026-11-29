import Link from "next/link";
import ThinkerLogo from "@/components/ThinkerLogo";
import HeaderCloud from "@/components/HeaderCloud";

export default function Hero() {
  return (
    <section className="relative overflow-visible bg-linear-to-r from-[#cdffd8] to-[#94b9ff] min-h-[85vh] flex items-center justify-center">

      {/* Cloud */}
      <HeaderCloud />

      {/* Hero content */}
      <div className="relative z-10 max-w-7xl mx-auto px-8 flex justify-center">

        <div className="text-center">

          {/* Thinker Logo */}
          <div className="flex justify-center mb-8 translate-y-20">
            <ThinkerLogo />
          </div>

          <h1 className="text-8xl tracking-medium text-black [font-family:'Gulfs_Display',sans-serif] [transform:scaleX(1.3)] translate-y-25">
            Designed for
            <br />
            Smarter Decisions.
          </h1>

          <p className="mt-30 text-lg text-gray-600 leading-8">
            Powered by Artificial Intelligence.
            <br />
            Driven by Your Potential.
          </p>

          <div className="flex justify-center mt-8">
            <Link href="/student">
              <button className="bg-[#1F2937] font-extrabold text-white px-20 py-4 rounded-full text-sm transition hover:bg-[#111827]">
                Get Started
              </button>
            </Link>
          </div>

        </div>

      </div>

    </section>
  );
}