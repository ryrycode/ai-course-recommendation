export default function Features() {
  return (
    <section className="relative bg-linear-to-r from-[#cdffd8] to-[#94b9ff] min-h-[10vh] pt-50">

      {/* White panel */}
      <div className="relative left-1/2 -translate-x-1/2 w-[100%] bg-white rounded-t-[500px] min-h-[50vh]">

        {/* Thinker1 */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 z-20">
          <img
            src="/Thinker1.png"
            alt="Feature"
            className="w-[200px] h-auto"
          />
        </div>

        <div className="max-w-7xl mx-auto px-8 py-20">

          <h2 className="text-4xl font-bold text-center text-[#293a6d]">
            Why Choose Our System?
          </h2>

          <p className="text-center text-gray-600 mt-4 max-w-3xl mx-auto">
            The AI-Based Course Recommendation System helps students make
            informed academic decisions through intelligent assessment and
            personalized recommendations.
          </p>

          <div className="grid md:grid-cols-3 gap-10 mt-16">

            <div className="p-8 rounded-2xl shadow border border-black">
              <h3 className=" text-center text-xl font-bold text-[#293a6d]">
                AI Recommendation
              </h3>

              <p className="mt-4 text-gray-600">
                Uses AI techniques to recommend suitable academic programs
                based on assessment results.
              </p>
            </div>

            <div className="p-8 rounded-2xl shadow border border-black">
              <h3 className="text-center text-xl font-bold text-[#293a6d]">
                Personalized Assessment
              </h3>

              <p className="mt-4 text-gray-600">
                Evaluates students' interests, aptitude, strengths,
                and career preferences.
              </p>
            </div>

            <div className="p-8 rounded-2xl shadow border border-black">
              <h3 className="text-center text-xl font-bold text-[#293a6d]">
                Smart Decision Support
              </h3>

              <p className="mt-4 text-gray-600">
                Helps students select academic programs that align
                with their future goals.
              </p>
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}