"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThinkerLogo from "@/components/ThinkerLogo";

const API_BASE_URL = "http://127.0.0.1:8000";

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

export default function AssessmentReviewPage() {
  const router = useRouter();

  const [studentInfo, setStudentInfo] = useState(null);
  const [interests, setInterests] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [categoryResults, setCategoryResults] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadReviewData() {
      try {
        const savedStudentInfo =
          sessionStorage.getItem("thinkerStudentInfo");

        const savedInterests =
          sessionStorage.getItem("thinkerInterests");

        const savedPreferences =
          sessionStorage.getItem("thinkerPreferences");

        const savedAttemptId =
          sessionStorage.getItem("thinkerAttemptId");

        if (savedStudentInfo) {
          setStudentInfo(JSON.parse(savedStudentInfo));
        }

        if (savedInterests) {
          setInterests(JSON.parse(savedInterests));
        }

        if (savedPreferences) {
          setPreferences(JSON.parse(savedPreferences));
        }

        if (savedAttemptId) {
          setAttemptId(savedAttemptId);

          const resultsResponse = await fetch(
            `${API_BASE_URL}/assessment/attempts/${savedAttemptId}/results`
          );

          if (resultsResponse.ok) {
            const resultsData = await resultsResponse.json();

            setCategoryResults(
              resultsData.categories || []
            );
          }
        }
      } catch (error) {
        console.error(
          "Failed to load assessment review data:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadReviewData();
  }, []);

  async function handleSubmit() {
    if (submitting) {
      return;
    }

    const storedAttemptId =
      attemptId ||
      sessionStorage.getItem("thinkerAttemptId");

    if (!storedAttemptId) {
      console.error("Assessment attempt ID not found.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/assessment/attempts/${storedAttemptId}/complete`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to complete assessment"
        );
      }

      sessionStorage.setItem(
        "thinkerAssessmentCompleted",
        "true"
      );

      router.push("/results");
    } catch (error) {
      console.error(
        "Assessment completion error:",
        error
      );

      setSubmitting(false);
    }
  }

  function handleEditStudentInfo() {
    router.push("/student");
  }

  function handleEditInterests() {
    router.push("/student/interests");
  }

  function handleEditSkills() {
    router.push("/assessment/questions");
  }

  function handleEditPreferences() {
    router.push("/assessment/preferences");
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-r from-[#cdffd8] to-[#94b9ff] flex items-center justify-center">
        <p className="text-[#111827] font-semibold">
          Loading review...
        </p>
      </main>
    );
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
                const active = step.number === 5;
                const completed = step.number < 5;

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
                    <div
                      className={`
                        w-8 h-8 shrink-0 rounded-lg flex items-center justify-center
                        text-sm font-semibold
                        ${
                          active
                            ? "bg-[#642cff] text-white"
                            : completed
                            ? "bg-[#642cff] text-white"
                            : "bg-[#d9d9d9] text-white"
                        }
                      `}
                    >
                      {completed ? "✓" : step.number}
                    </div>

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

                    {active && (
                      <span className="text-[#642cff] text-sm">
                        ›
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
                Almost done!
              </p>

              <p className="text-[8px] text-gray-500 leading-tight mt-1">
                Review your information carefully before
                submitting your assessment.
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
                  HOME / ASSESSMENT / REVIEW
                </p>

                {/* TITLE */}
                <div className="flex items-center justify-between mt-1.5">
                  <h1 className="text-xl font-bold text-[#111827]">
                    Assessment Review
                  </h1>

                  <span className="px-3 py-1.5 rounded-full bg-[#cdbbff] text-[#642cff] text-[9px] font-medium">
                    Step 5 of 6
                  </span>
                </div>

                {/* PROGRESS */}
                <div className="w-full h-1.5 bg-[#d7e2f5] rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="h-full bg-[#7442e8] rounded-full"
                    style={{ width: "83.33%" }}
                  />
                </div>

                {/* INTRO */}
                <div className="mt-3">
                  <h2 className="text-[22px] font-bold text-[#293a6d]">
                    Review your assessment
                  </h2>

                  <p className="text-[10px] text-gray-600 leading-snug max-w-[650px]">
                    Make sure your information and responses are
                    correct before submitting your assessment.
                  </p>
                </div>

                {/* PERSONAL INFORMATION */}
                <ReviewCard
                  title="Personal Information"
                  onEdit={handleEditStudentInfo}
                >
                  {studentInfo ? (
                    <div className="grid grid-cols-2 gap-x-5 gap-y-3">
                      <ReviewItem
                        label="Full Name"
                        value={studentInfo.fullName}
                      />

                      <ReviewItem
                        label="Email Address"
                        value={studentInfo.email}
                      />

                      <ReviewItem
                        label="Current School"
                        value={studentInfo.currentSchool}
                      />

                      <ReviewItem
                        label="Senior High School Strand"
                        value={studentInfo.strand}
                      />

                      <ReviewItem
                        label="Expected College Entry Year"
                        value={studentInfo.collegeYear}
                      />
                    </div>
                  ) : (
                    <EmptyState text="No personal information found." />
                  )}
                </ReviewCard>

                {/* INTERESTS */}
                <ReviewCard
                  title="Interests & Hobbies"
                  onEdit={handleEditInterests}
                >
                  {interests ? (
                    <div className="space-y-3">
                      <TagGroup
                        label="Interests"
                        items={interests.interests}
                      />

                      <TagGroup
                        label="Hobbies"
                        items={interests.hobbies}
                      />

                      <TagGroup
                        label="Favorite Subjects"
                        items={interests.subjects}
                      />
                    </div>
                  ) : (
                    <EmptyState text="No interests and hobbies found." />
                  )}
                </ReviewCard>

                {/* SKILLS ASSESSMENT */}
                <ReviewCard
                  title="Skills Assessment"
                  onEdit={handleEditSkills}
                >
                  <div className="rounded-lg bg-[#f7f4ff] border border-[#ddd1ff] p-3">

                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-[12px] font-semibold text-[#111827]">
                          30 Questions Completed
                        </p>

                        <p className="text-[9px] text-gray-500 mt-0.5">
                          Your category scores are based on your
                          assessment responses.
                        </p>
                      </div>

                      <div className="w-10 h-10 rounded-full bg-[#d9caff] flex items-center justify-center text-[#642cff] font-bold">
                        ✓
                      </div>
                    </div>

                    {categoryResults.length > 0 ? (
                      <div className="space-y-2.5">
                        {categoryResults.map((result) => (
                          <div key={result.category}>
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-[9px] font-medium text-gray-700">
                                {result.category}
                              </p>

                              <p className="text-[9px] font-bold text-[#642cff]">
                                {result.percentage}%
                              </p>
                            </div>

                            <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                              <div
                                className="h-full bg-[#7442e8] rounded-full"
                                style={{
                                  width: `${result.percentage}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[9px] text-gray-400">
                        Category scores are not available yet.
                      </p>
                    )}
                  </div>
                </ReviewCard>

                {/* PREFERENCES */}
                <ReviewCard
                  title="Preferences"
                  onEdit={handleEditPreferences}
                >
                  {preferences ? (
                    <div className="space-y-3">
                      <TagGroup
                        label="Preferred Work Environment"
                        items={preferences.workEnvironment}
                      />

                      <TagGroup
                        label="Career Priorities"
                        items={preferences.careerPriorities}
                      />

                      <TagGroup
                        label="Preferred Learning Style"
                        items={preferences.learningStyle}
                      />
                    </div>
                  ) : (
                    <EmptyState text="No preferences found." />
                  )}
                </ReviewCard>

                {/* NOTICE */}
                <div className="mt-4 rounded-lg border border-[#f0d89b] bg-[#fff8df] p-3">
                  <p className="text-[11px] font-semibold text-[#8a6d1d]">
                    Before you submit
                  </p>

                  <p className="text-[9px] text-[#8a6d1d] leading-relaxed mt-1">
                    Once you submit your assessment, your responses
                    will be processed to generate your personalized
                    course recommendation.
                  </p>
                </div>

              </div>
            </div>

            {/* FIXED NAVIGATION */}
            <div className="shrink-0 border-t border-gray-200 bg-white px-6 py-2.5">
              <div className="max-w-[760px] mx-auto flex items-center justify-between">

                <button
                  type="button"
                  onClick={() =>
                    router.push("/assessment/preferences")
                  }
                  className="px-5 py-2 rounded-md border border-gray-300 text-[10px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  ← Previous
                </button>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`
                    px-6 py-2 rounded-md text-[10px] font-semibold
                    ${
                      submitting
                        ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                        : "bg-[#642cff] text-white hover:bg-[#5420e0]"
                    }
                  `}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Assessment →"}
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

/* REVIEW CARD */

function ReviewCard({ title, onEdit, children }) {
  return (
    <div className="mt-4 rounded-lg border border-gray-300 bg-white p-4">

      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[14px] font-bold text-[#111827]">
          {title}
        </h3>

        <button
          type="button"
          onClick={onEdit}
          className="text-[9px] font-semibold text-[#642cff] hover:underline"
        >
          Edit
        </button>
      </div>

      {children}
    </div>
  );
}

/* REVIEW ITEM */

function ReviewItem({ label, value }) {
  return (
    <div>
      <p className="text-[8px] text-gray-400 uppercase">
        {label}
      </p>

      <p className="text-[10px] font-medium text-[#111827] mt-0.5">
        {value || "Not provided"}
      </p>
    </div>
  );
}

/* TAG GROUP */

function TagGroup({ label, items }) {
  return (
    <div>
      <p className="text-[9px] font-semibold text-gray-500 mb-1.5">
        {label}
      </p>

      {items && items.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((item) => (
            <span
              key={item}
              className="px-2.5 py-1 rounded-full bg-[#eee8ff] text-[#642cff] text-[8px] font-medium"
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[8px] text-gray-400">
          None selected
        </p>
      )}
    </div>
  );
}

/* EMPTY STATE */

function EmptyState({ text }) {
  return (
    <p className="text-[9px] text-gray-400">
      {text}
    </p>
  );
}