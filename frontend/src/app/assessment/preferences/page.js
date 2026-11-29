"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThinkerLogo from "@/components/ThinkerLogo";

const steps = [
  {
    number: 1,
    title: "Personal Information",
    subtitle: "User Info",
  },
  {
    number: 2,
    title: "Interest & Hobbies",
    subtitle: "Discover Interests",
  },
  {
    number: 3,
    title: "Skills Assessment",
    subtitle: "30 Questions",
  },
  {
    number: 4,
    title: "Preferences",
    subtitle: "Work & Career",
  },
  {
    number: 5,
    title: "Assessment Review",
    subtitle: "Review Answers",
  },
  {
    number: 6,
    title: "Result",
    subtitle: "Course Recommendation",
  },
];

const workEnvironments = [
  "Working with technology",
  "Working with people",
  "Working with data and numbers",
  "Creative/design work",
  "Hands-on work",
  "Business/entrepreneurial work",
];

const careerPriorities = [
  "Job stability",
  "High earning potential",
  "Career growth",
  "Creativity",
  "Helping others",
  "Flexible/remote work",
];

const learningStyles = [
  "Hands-on projects",
  "Problem-solving activities",
  "Reading and research",
  "Group activities",
  "Visual learning",
  "Discussions and presentations",
];

export default function PreferencesPage() {
  const router = useRouter();

  const [preferences, setPreferences] = useState({
    workEnvironment: [],
    careerPriorities: [],
    learningStyle: [],
  });

  useEffect(() => {
    const savedPreferences = sessionStorage.getItem(
      "thinkerPreferences"
    );

    if (savedPreferences) {
      try {
        setPreferences(JSON.parse(savedPreferences));
      } catch (error) {
        console.error(
          "Failed to load saved preferences:",
          error
        );
      }
    }
  }, []);

  function toggleSelection(category, value) {
    setPreferences((previous) => {
      const currentValues = previous[category];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...previous,
        [category]: updatedValues,
      };
    });
  }

  function isSelected(category, value) {
    return preferences[category].includes(value);
  }

  function handlePrevious() {
    router.push("/assessment/questions");
  }

  function handleContinue() {
    const hasPreferences =
      preferences.workEnvironment.length > 0 ||
      preferences.careerPriorities.length > 0 ||
      preferences.learningStyle.length > 0;

    if (!hasPreferences) {
      return;
    }

    sessionStorage.setItem(
      "thinkerPreferences",
      JSON.stringify(preferences)
    );

    router.push("/assessment/review");
  }

  return (
    <main className="h-screen bg-[#f3f4f6] px-2 py-2 overflow-hidden">
      <div className="h-[calc(100vh-16px)] bg-white shadow-sm flex flex-col overflow-hidden">

        {/* HEADER */}
        <header className="h-[64px] shrink-0 border-b border-gray-200 bg-white flex items-center justify-between px-5">
          <div className="flex items-center">
            <ThinkerLogo />
          </div>

          <div className="px-3 py-1.5 rounded-full bg-[#e9ffd7] text-[#4d9d32] text-[11px] font-medium">
            Assessment mode
          </div>
        </header>

        {/* PORTAL */}
        <div className="flex-1 min-h-0 flex overflow-hidden">

          {/* SIDEBAR */}
          <aside className="w-[145px] shrink-0 bg-white border-r border-gray-200 p-2.5 flex flex-col">

            <div className="space-y-1.5">
              {steps.map((step) => {
                const active = step.number === 4;
                const completed = step.number < 4;

                return (
                  <div
                    key={step.number}
                    className={`
                      rounded-lg px-2.5 py-2.5 flex items-center gap-2
                      ${
                        active
                          ? "bg-[#dcd0ff]"
                          : "bg-[#f7f7f7]"
                      }
                    `}
                  >
                    {/* STEP NUMBER */}
                    <div
                      className={`
                        w-8 h-8 shrink-0 rounded-lg flex items-center justify-center
                        text-sm font-semibold
                        ${
                          active
                            ? "bg-[#642cff] text-white"
                            : completed
                            ? "bg-[#d9d9d9] text-white"
                            : "bg-[#d9d9d9] text-white"
                        }
                      `}
                    >
                      {completed ? "✓" : step.number}
                    </div>

                    {/* STEP TEXT */}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`
                          text-[9px] leading-tight font-semibold
                          ${
                            active
                              ? "text-[#111827]"
                              : "text-[#333333]"
                          }
                        `}
                      >
                        {step.title}
                      </p>

                      <p className="text-[7px] text-gray-400 mt-0.5 leading-tight">
                        {step.subtitle}
                      </p>
                    </div>

                    {/* ACTIVE ARROW */}
                    {active && (
                      <span className="text-[#642cff] text-sm">
                        ›
                      </span>
                    )}

                    {/* COMPLETED INDICATOR */}
                    {completed && (
                      <span className="text-[#16c784] text-[11px]">
                        ●
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* HELP CARD */}
            <div className="mt-auto rounded-md border border-gray-300 bg-[#fafafa] p-2.5">
              <div className="text-[#642cff] text-base mb-1">
                ♧
              </div>

              <p className="text-[10px] font-semibold text-gray-800">
                Need a little help?
              </p>

              <p className="text-[8px] text-gray-500 leading-tight mt-1">
                Choose the options that best describe what
                you prefer. There are no right or wrong answers.
              </p>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <section className="flex-1 min-h-0 flex flex-col bg-linear-to-br from-[#f5ffff] via-[#f5fbff] to-[#94b9ff]">

            {/* SCROLLABLE CONTENT */}
            <div className="flex-1 min-h-0 overflow-y-auto">

              <div className="max-w-[760px] mx-auto px-6 py-5">

                {/* BREADCRUMB */}
                <p className="text-[10px] font-medium text-[#111827] uppercase">
                  HOME / ASSESSMENT / PREFERENCES
                </p>

                {/* TITLE ROW */}
                <div className="flex items-center justify-between mt-1.5">
                  <h1 className="text-xl font-bold text-[#111827]">
                    Preferences
                  </h1>

                  <span className="px-3 py-1.5 rounded-full bg-[#cdbbff] text-[#642cff] text-[9px] font-medium">
                    Step 4 of 6
                  </span>
                </div>

                {/* STEP PROGRESS */}
                <div className="w-full h-1.5 bg-[#d7e2f5] rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="h-full bg-[#7442e8] rounded-full"
                    style={{
                      width: "66.67%",
                    }}
                  />
                </div>

                {/* INTRO */}
                <div className="mt-3">
                  <h2 className="text-[22px] font-bold text-[#293a6d]">
                    Tell us what you prefer
                  </h2>

                  <p className="text-[10px] text-gray-600 leading-snug max-w-[650px]">
                    Select the options that best describe your
                    preferred work environment, career goals,
                    and learning style.
                  </p>
                </div>

                {/* WORK ENVIRONMENT */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-bold text-[#111827]">
                      Preferred Work Environment
                    </h3>

                    <span className="text-[9px] text-gray-400">
                      {preferences.workEnvironment.length} Selected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {workEnvironments.map((option) => {
                      const selected = isSelected(
                        "workEnvironment",
                        option
                      );

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            toggleSelection(
                              "workEnvironment",
                              option
                            )
                          }
                          className={`
                            min-h-[52px] rounded-lg border px-3 py-2
                            text-left text-[10px] font-semibold
                            transition
                            ${
                              selected
                                ? "border-[#642cff] bg-[#e4d9ff] text-[#642cff]"
                                : "border-gray-300 bg-white text-gray-700 hover:border-[#b7a1ee]"
                            }
                          `}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`
                                w-5 h-5 shrink-0 rounded-full border
                                flex items-center justify-center text-[10px]
                                ${
                                  selected
                                    ? "border-[#642cff] bg-[#642cff] text-white"
                                    : "border-gray-300 bg-white"
                                }
                              `}
                            >
                              {selected ? "✓" : ""}
                            </span>

                            <span>{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CAREER PRIORITIES */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-bold text-[#111827]">
                      Career Priorities
                    </h3>

                    <span className="text-[9px] text-gray-400">
                      {preferences.careerPriorities.length} Selected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {careerPriorities.map((option) => {
                      const selected = isSelected(
                        "careerPriorities",
                        option
                      );

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            toggleSelection(
                              "careerPriorities",
                              option
                            )
                          }
                          className={`
                            min-h-[52px] rounded-lg border px-3 py-2
                            text-left text-[10px] font-semibold
                            transition
                            ${
                              selected
                                ? "border-[#642cff] bg-[#e4d9ff] text-[#642cff]"
                                : "border-gray-300 bg-white text-gray-700 hover:border-[#b7a1ee]"
                            }
                          `}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`
                                w-5 h-5 shrink-0 rounded-full border
                                flex items-center justify-center text-[10px]
                                ${
                                  selected
                                    ? "border-[#642cff] bg-[#642cff] text-white"
                                    : "border-gray-300 bg-white"
                                }
                              `}
                            >
                              {selected ? "✓" : ""}
                            </span>

                            <span>{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* LEARNING STYLE */}
                <div className="mt-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-bold text-[#111827]">
                      Preferred Learning Style
                    </h3>

                    <span className="text-[9px] text-gray-400">
                      {preferences.learningStyle.length} Selected
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {learningStyles.map((option) => {
                      const selected = isSelected(
                        "learningStyle",
                        option
                      );

                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            toggleSelection(
                              "learningStyle",
                              option
                            )
                          }
                          className={`
                            min-h-[52px] rounded-lg border px-3 py-2
                            text-left text-[10px] font-semibold
                            transition
                            ${
                              selected
                                ? "border-[#642cff] bg-[#e4d9ff] text-[#642cff]"
                                : "border-gray-300 bg-white text-gray-700 hover:border-[#b7a1ee]"
                            }
                          `}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`
                                w-5 h-5 shrink-0 rounded-full border
                                flex items-center justify-center text-[10px]
                                ${
                                  selected
                                    ? "border-[#642cff] bg-[#642cff] text-white"
                                    : "border-gray-300 bg-white"
                                }
                              `}
                            >
                              {selected ? "✓" : ""}
                            </span>

                            <span>{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>

            {/* FIXED NAVIGATION */}
            <div className="shrink-0 border-t border-gray-200 bg-white px-6 py-2.5">
              <div className="max-w-[760px] mx-auto flex items-center justify-between">

                <button
                  type="button"
                  onClick={handlePrevious}
                  className="px-5 py-2 rounded-md border border-gray-300 text-[10px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={
                    preferences.workEnvironment.length === 0 &&
                    preferences.careerPriorities.length === 0 &&
                    preferences.learningStyle.length === 0
                  }
                  className={`
                    px-6 py-2 rounded-md text-[10px] font-semibold
                    ${
                      preferences.workEnvironment.length > 0 ||
                      preferences.careerPriorities.length > 0 ||
                      preferences.learningStyle.length > 0
                        ? "bg-[#642cff] text-white hover:bg-[#5420e0]"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }
                  `}
                >
                  Continue →
                </button>

              </div>
            </div>

          </section>
        </div>

        {/* FOOTER */}
        <footer className="h-6 shrink-0 border-t border-gray-200 bg-white px-5 flex items-center justify-between">
          <p className="text-[7px] text-gray-400">
            © 2026 Thinker AI. All rights reserved.
          </p>

          <p className="text-[7px] text-gray-400">
            Course Discovery Platform
          </p>
        </footer>

      </div>
    </main>
  );
}