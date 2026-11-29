"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThinkerLogo from "@/components/ThinkerLogo";

const steps = [
  {
    number: 1,
    title: "Personal Information",
    description: "User Profile",
  },
  {
    number: 2,
    title: "Interest & Hobbies",
    description: "Discover Interest",
  },
  {
    number: 3,
    title: "Skills Assessment",
    description: "20 Questions",
  },
  {
    number: 4,
    title: "Preferences",
    description: "Your Ideal Environment",
  },
  {
    number: 5,
    title: "Assessment Review",
    description: "Review Answer",
  },
  {
    number: 6,
    title: "Result",
    description: "Course Recommendation",
  },
];

const interests = [
  "Technology",
  "Arts & Design",
  "Business & Management",
  "Science",
  "Mathematics",
  "Psychology",
  "Healthcare",
  "Engineering",
  "Education",
  "Communication",
  "Environment",
  "Artificial Intelligence",
  "Media & Photography",
  "Travel & Tourism",
  "Architecture",
  "Law & Society",
];

const hobbies = [
  "Playing Video Game",
  "Drawing & Painting",
  "Photography",
  "Video Editing",
  "Coding",
  "Reading Books",
  "Listening to Music",
  "Writing",
  "Playing Sports",
  "Dancing",
  "Cooking",
  "Singing",
  "Solving Puzzles",
  "Online Selling",
  "Building & Fixing Things",
  "Graphic Designing",
  "Traveling",
  "Volunteering",
];

const favoriteSubjects = [
  "Mathematics",
  "Biology",
  "Physics",
  "Chemistry",
  "Computer Studies",
  "English",
  "Communication",
  "Social Studies",
  "Economics",
  "Arts",
  "History",
  "Physical Education",
];

function SelectionSection({
  title,
  description,
  options,
  selected,
  setSelected,
}) {
  function toggleSelection(option) {
    setSelected((previous) =>
      previous.includes(option)
        ? previous.filter((item) => item !== option)
        : [...previous, option]
    );
  }

  return (
    <section className="bg-white rounded-xl border border-[#293a6d] p-3 md:p-4">

      <h3 className="text-sm font-bold text-[#111827]">
        {title}
      </h3>

      <p className="text-[8px] text-gray-600 mt-0.5">
        {description}
      </p>

      <p className="text-[7px] text-[#5420e8] font-semibold mt-1 uppercase">
        {selected.length} Selected
      </p>

      <div className="grid grid-cols-3 gap-1 mt-2">
        {options.map((option) => {
          const selectedOption = selected.includes(option);

          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleSelection(option)}
              className={`min-h-[40px] rounded-md border px-2 py-1 text-left text-[8px] transition ${
                selectedOption
                  ? "border-[#5420e8] bg-[#e8e1ff] text-[#293a6d] font-semibold"
                  : "border-[#4b8df8] bg-white text-gray-800 hover:bg-[#f3f6ff]"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

    </section>
  );
}

export default function InterestsPage() {
  const router = useRouter();

  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedHobbies, setSelectedHobbies] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  useEffect(() => {
    const saved = sessionStorage.getItem("thinkerInterests");

    if (saved) {
      try {
        const data = JSON.parse(saved);

        setSelectedInterests(data.interests || []);
        setSelectedHobbies(data.hobbies || []);
        setSelectedSubjects(data.subjects || []);
      } catch (error) {
        console.error("Failed to load saved interests:", error);
      }
    }
  }, []);

  function handlePrevious() {
    router.push("/student");
  }

  function handleContinue() {
    const data = {
      interests: selectedInterests,
      hobbies: selectedHobbies,
      subjects: selectedSubjects,
    };

    sessionStorage.setItem(
      "thinkerInterests",
      JSON.stringify(data)
    );

    router.push("/assessment/questions");
  }

  return (
    <main className="h-screen bg-[#f3f4f6] px-2 py-2 overflow-hidden">

      {/* Main Portal */}
      <div className="h-[calc(100vh-16px)] bg-white shadow-sm flex flex-col overflow-hidden">

        {/* Header */}
        <header className="h-14 shrink-0 border-b border-gray-200 bg-white flex items-center justify-between px-4">

          <ThinkerLogo />

          <div className="text-[9px] text-[#293a6d] font-semibold bg-[#dff7cf] px-3 py-1 rounded-full">
            Assessment Mode
          </div>

        </header>

        {/* Main Area */}
        <div className="flex flex-1 min-h-0">

          {/* Sidebar */}
          <aside className="w-[135px] md:w-[155px] shrink-0 bg-[#f5f5f5] border-r border-gray-200 p-2 hidden sm:block overflow-hidden">

            <p className="text-[8px] text-gray-500 font-medium px-2 mb-2">
              COURSE ASSESSMENT
            </p>

            <div className="space-y-2">

              {steps.map((step) => {
                const currentStep = 2;
                const active = step.number === currentStep;
                const completed = step.number < currentStep;

                return (
                  <div
                    key={step.number}
                    className={`rounded-lg p-2 ${
                      active ? "bg-[#d8d2ff]" : "bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">

                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-lg font-bold ${
                          active || completed
                            ? "bg-[#5420e8] text-white"
                            : "bg-gray-200 text-gray-500"
                        }`}
                      >
                        {completed ? "✓" : step.number}
                      </div>

                      <div className="min-w-0 flex-1">

                        <p
                          className={`text-[8px] leading-tight font-bold ${
                            active
                              ? "text-[#111827]"
                              : completed
                                ? "text-[#5420e8]"
                                : "text-gray-700"
                          }`}
                        >
                          {step.title}
                        </p>

                        <p className="text-[6px] text-gray-400 mt-0.5">
                          {step.description}
                        </p>

                      </div>

                      {active && (
                        <span className="text-[#5420e8] text-sm">
                          ›
                        </span>
                      )}

                    </div>
                  </div>
                );
              })}

            </div>

            {/* Help Card */}
            <div className="mt-3 bg-white rounded-lg border border-gray-200 p-2">

              <div className="w-4 h-4 rounded-full border border-[#5420e8] flex items-center justify-center text-[9px] text-[#5420e8]">
                ?
              </div>

              <p className="text-[8px] font-bold text-gray-800 mt-2">
                Need a little help?
              </p>

              <p className="text-[7px] text-gray-500 leading-relaxed mt-1">
                Answer honestly. Your responses will help identify
                courses that match your profile.
              </p>

            </div>

          </aside>

          {/* Right Side */}
          <section className="flex-1 min-w-0 min-h-0 flex flex-col bg-linear-to-br from-[#c8f7d7] via-[#b9e4ef] to-[#93b7ff]">

            {/* Top Information */}
            <div className="shrink-0 px-5 md:px-8 pt-5">

              {/* Breadcrumb + Step */}
              <div className="flex items-center justify-between">

                <p className="text-[8px] text-[#111827] uppercase">
                  Home / Assessment / Interests & Hobbies
                </p>

                <span className="text-[8px] bg-[#8db8ff] text-[#293a6d] px-2 py-1 rounded-full">
                  Step 2 of 6
                </span>

              </div>

              {/* Page Title */}
              <h1 className="text-lg md:text-xl font-bold text-[#111827] mt-1">
                Interests & Hobbies
              </h1>

              {/* Progress */}
              <div className="w-full h-1.5 bg-white/70 rounded-full mt-2 overflow-hidden">
                <div className="w-[33.33%] h-full bg-[#54b9e8] rounded-full" />
              </div>

              {/* Introduction */}
              <div className="mt-2">

                <h2 className="text-xl md:text-2xl font-bold text-[#293a6d]">
                  What makes you, you?
                </h2>

                <p className="text-[9px] text-[#293a6d]">
                  Choose your interests, favorite activities, and school
                  subjects. You can select multiple options.
                </p>

              </div>

            </div>

            {/* ONLY THIS AREA SCROLLS */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 md:px-8 py-2">

              <div className="space-y-2">

                <SelectionSection
                  title="Interests"
                  description="Choose fields and topics you find interesting."
                  options={interests}
                  selected={selectedInterests}
                  setSelected={setSelectedInterests}
                />

                <SelectionSection
                  title="Hobbies"
                  description="Select the activities you enjoy during your free time."
                  options={hobbies}
                  selected={selectedHobbies}
                  setSelected={setSelectedHobbies}
                />

                <SelectionSection
                  title="Favorite Subjects"
                  description="Select the academic subjects you enjoy."
                  options={favoriteSubjects}
                  selected={selectedSubjects}
                  setSelected={setSelectedSubjects}
                />

              </div>

            </div>

            {/* FIXED NAVIGATION */}
            <div className="shrink-0 px-5 md:px-8 py-3 border-t border-white/40">

              <div className="flex items-center justify-between">

                <button
                  type="button"
                  onClick={handlePrevious}
                  className="rounded-full bg-white/60 text-gray-600 px-4 py-1.5 text-[8px] font-semibold hover:bg-white transition"
                >
                  ← Previous
                </button>

                <span className="text-[8px] text-gray-500">
                  Page 2 of 6
                </span>

                <button
                  type="button"
                  onClick={handleContinue}
                  className="rounded-full bg-[#293a6d] text-white px-4 py-1.5 text-[8px] font-bold hover:bg-[#1f2d59] transition"
                >
                  Continue →
                </button>

              </div>

            </div>

          </section>

        </div>

        {/* Footer */}
        <footer className="h-8 shrink-0 border-t border-gray-200 bg-white px-4 flex items-center justify-between">

          <p className="text-[7px] text-gray-400">
            © 2026 THINKER - AI-Based Course Recommendation
          </p>

          <p className="text-[7px] text-gray-400">
            Student Assessment Portal
          </p>

        </footer>

      </div>

    </main>
  );
}