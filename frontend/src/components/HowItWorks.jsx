export default function HowItWorks() {
  return (
    <section className="bg-white min-h-[70vh] flex items-center">

      <div className="max-w-7xl mx-auto px-8">

        {/* Thinker2 */}
        <div className="absolute -bottom-179 left-[60%] -translate-x-1/2 z-20">
          <img
            src="/Thinker2.png"
            alt="Feature"
            className="w-[80px] h-auto"
          />
        </div>
        
        {/* Thinker3 */}
        <div className="absolute -bottom-229 left-[17%] -translate-x-1/2 z-20">
            <img
            src="/Thinker3.png"
            alt="Feature"
            className="w-[65px] h-auto"
          />
        </div>

        {/* Thinker4 */}
        <div className="absolute -bottom-229 left-[47%] -translate-x-1/2 z-20">
            <img
            src="/Thinker4.png"
            alt="Feature"
            className="w-[65px] h-auto"
          />
        </div>

        {/* Thinker5 */}
        <div className="absolute -bottom-229 left-[77%] -translate-x-1/2 z-20">
            <img
            src="/Thinker5.png"
            alt="Feature"
            className="w-[65px] h-auto"
          />
        </div>

        <h2 className="text-4xl font-bold text-center text-[#293a6d]">
          How It Works
        </h2>

        <p className="text-center text-gray-600 mt-4 max-w-3xl mx-auto">
          The system guides students through a simple three-step process
          to generate personalized course recommendations.
        </p>

        <div className="grid md:grid-cols-3 gap-10 mt-16">

          {/* Step 1 */}
          <div className="text-center">

            <div className="w-15 h-15 mx-auto rounded-full bg-[#293a6d] text-white flex items-center justify-center text-3xl font-bold">
              1
            </div>

            <h3 className="mt-6 text-2xl text-[#293a6d] font-semibold">
              Take the Assessment
            </h3>

            <p className="mt-4 text-gray-600">
              Answer questions about your interests, strengths,
              academic abilities, and career preferences.
            </p>

          </div>

          {/* Step 2 */}
          <div className="text-center">

            <div className="w-15 h-15 mx-auto rounded-full bg-[#293a6d] text-white flex items-center justify-center text-3xl font-bold">
              2
            </div>

            <h3 className="mt-6 text-2xl text-[#293a6d] font-semibold">
              AI Analysis
            </h3>

            <p className="mt-4 text-gray-600">
              The AI analyzes your assessment results and compares
              them with the course recommendation matrix.
            </p>

          </div>

          {/* Step 3 */}
          <div className="text-center">

            <div className="w-15 h-15 mx-auto rounded-full bg-[#293a6d] text-white flex items-center justify-center text-3xl font-bold">
              3
            </div>

            <h3 className="mt-6 text-2xl text-[#293a6d] font-semibold">
              Get Recommendations
            </h3>

            <p className="mt-4 text-gray-600">
              Receive personalized course recommendations together
              with possible career opportunities.
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}