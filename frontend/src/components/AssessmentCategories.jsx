export default function AssessmentCategories() {
  const skills = [
    {
      name: "Analytical & Logical",
      color: "bg-[#c2cdff]",
    },
    {
      name: "Verbal & Linguistic",
      color: "bg-[#d8c7fa]",
    },
    {
      name: "Quantitative & Numerical",
      color: "bg-[#ffc2e8]",
    },
    {
      name: "Spatial & Mechanical",
      color: "bg-[#ffd9c2]",
    },
    {
      name: "Interpersonal & Emotional",
      color: "bg-[#fff3c2]",
    },
    {
      name: "Organizational & Detail-Oriented",
      color: "bg-[#d9f4cd]",
    },
  ];

  return (
    <section className="bg-white min-h-[85vh] flex items-center">
      <div className="max-w-7xl mx-auto px-8">

        <h2 className="text-4xl font-bold text-center text-[#293a6d]">
          Assessment Categories
        </h2>

        <p className="text-center text-gray-600 mt-4 max-w-3xl mx-auto">
          The assessment measures six important skill areas to determine
          the academic programs that best match each student's strengths
          and career interests.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-10">

          {skills.map((skill, index) => (
            <div
              key={index}
              className={`${skill.color} border border-black rounded-2xl p-6 shadow hover:shadow-lg transition`}
            >
              <h3 className="text-xl font-bold text-[#293a6d] text-center">
                {skill.name}
              </h3>
            </div>
          ))}

        </div>

      </div>
    </section>
  );
}