export default function Footer() {
  return (
    <footer className="w-full bg-linear-to-r from-[#cdffd8] to-[#94b9ff] py-5">
      <div className="max-w-3xl mx-auto px-6">

        <div className="grid grid-cols-1 md:grid-cols-2 items-center">

          {/* About Us */}
          <div className="px-6 text-center md:border-r md:border-gray-500/50">
            <div className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold">
                i
              </span>

              <h3 className="text-sm font-bold text-black">
                About Us
              </h3>
            </div>

            <p className="mt-2 text-[11px] text-gray-800 leading-relaxed max-w-xs mx-auto">
              Thinker AI is an AI-based course recommendation
              system developed to help students make more
              informed decisions about their future academic
              paths through personalized course recommendations.
            </p>
          </div>

          {/* Contact */}
          <div className="px-6 text-center mt-5 md:mt-0">
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm">
                📞
              </span>

              <h3 className="text-sm font-bold text-black">
                Contact
              </h3>
            </div>

            <p className="mt-2 text-[11px] text-gray-800 leading-relaxed max-w-xs mx-auto">
              Have questions or concerns about
              Thinker AI? You can reach out to our
              project team.
            </p>

            <p className="mt-2 text-[11px] font-bold text-gray-800">
              Email: thinker@gmail.com
            </p>
          </div>

        </div>

      </div>
    </footer>
  );
}