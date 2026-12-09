"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ThinkerLogo from "@/components/ThinkerLogo";

const API_BASE_URL = "http://127.0.0.1:8000";

const answerChoices = [
  {
    score: 1,
    label: "Strongly disagree",
  },
  {
    score: 2,
    label: "Disagree",
  },
  {
    score: 3,
    label: "Neutral",
  },
  {
    score: 4,
    label: "Agree",
  },
  {
    score: 5,
    label: "Strongly agree",
  },
];

const answerScores = {
  "Strongly Agree": 5,
  Agree: 4,
  Neutral: 3,
  Disagree: 2,
  "Strongly Disagree": 1,
};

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

export default function AssessmentQuestionsPage() {
  const router = useRouter();

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [attemptId, setAttemptId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const savedAnswers = sessionStorage.getItem(
      "thinkerAssessmentAnswers"
    );

    if (savedAnswers) {
      setAnswers(JSON.parse(savedAnswers));
    }
    async function startAssessment() {
      try {
        // Temporary student ID for testing.
        // This will later come from the student information flow.
        const studentId = sessionStorage.getItem("thinkerStudentId");

        if (!studentId) {
          console.error("Student ID not found in sessionStorage.");
          alert("Student information not found. Please start again.");
          router.push("/student");
          return;
        }

        const attemptResponse = await fetch(
          `${API_BASE_URL}/assessment/attempts/?student_id=${studentId}`,
          {
            method: "POST",
          }
        );

        if (!attemptResponse.ok) {
          throw new Error("Failed to create assessment attempt");
        }

        const attemptData = await attemptResponse.json();

        setAttemptId(attemptData.id);

        sessionStorage.setItem(
          "thinkerAttemptId",
          String(attemptData.id)
        );

        const questionsResponse = await fetch(
          `${API_BASE_URL}/assessment/questions`
        );

        if (!questionsResponse.ok) {
          throw new Error("Failed to load questions");
        }

        const questionsData = await questionsResponse.json();

        setQuestions(questionsData);
      } catch (error) {
        console.error("Assessment setup error:", error);
      } finally {
        setLoading(false);
      }
    }

    startAssessment();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-linear-to-r from-[#cdffd8] to-[#94b9ff] flex items-center justify-center">
        <p className="text-[#111827] font-semibold">
          Loading assessment...
        </p>
      </main>
    );
  }

  if (questions.length === 0) {
    return (
      <main className="min-h-screen bg-linear-to-r from-[#cdffd8] to-[#94b9ff] flex items-center justify-center">
        <p className="text-[#111827] font-semibold">
          No assessment questions found.
        </p>
      </main>
    );
  }

  const question = questions[currentQuestion];
  const totalQuestions = questions.length;
  const currentAnswer = answers[question.id];

  const questionNumber = currentQuestion + 1;

  const questionProgress =
    (questionNumber / totalQuestions) * 100;

  function handleAnswer(score) {
    const selectedChoice = answerChoices.find(
      (choice) => choice.score === score
    );

    setAnswers((previous) => {
      const updatedAnswers = {
        ...previous,
        [question.id]: {
          answer: selectedChoice.label,
          score: selectedChoice.score,
        },
      };

      sessionStorage.setItem(
        "thinkerAssessmentAnswers",
        JSON.stringify(updatedAnswers)
      );

      return updatedAnswers;
    });
  }

  function handlePrevious() {
    if (currentQuestion === 0) {
      router.push("/student/interests");
      return;
    }

    setCurrentQuestion((previous) => previous - 1);
  }

  async function handleNext() {
    if (!currentAnswer || submitting) {
      return;
    }

    if (currentQuestion === totalQuestions - 1) {
      setSubmitting(true);

      try {
        const responses = Object.entries({
          ...answers,
          [question.id]: currentAnswer,
        }).map(([questionId, answerData]) => ({
          question_id: Number(questionId),
          answer: answerData.answer,
          score:
            answerData.score ||
            answerScores[answerData.answer],
        }));

        const response = await fetch(
          `${API_BASE_URL}/assessment/attempts/${attemptId}/responses`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(responses),
          }
        );

        if (!response.ok) {
          throw new Error(
            "Failed to save assessment responses"
          );
        }

        router.push("/assessment/preferences");
      } catch (error) {
        console.error(
          "Assessment submission error:",
          error
        );

        setSubmitting(false);
      }

      return;
    }

    setCurrentQuestion((previous) => previous + 1);
  }

  const categoryName =
    question.category_name ||
    question.category ||
    question.categoryName ||
    "Skills Assessment";

  const questionText =
    question.question_text ||
    question.text ||
    question.question ||
    "";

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
                const active = step.number === 3;
                const completed = step.number < 3;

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
                Answer honestly. Your responses will help
                identify courses that match your profile.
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
                  HOME / ASSESSMENT / SKILLS ASSESSMENT
                </p>

                {/* TITLE ROW */}
                <div className="flex items-center justify-between mt-1.5">
                  <h1 className="text-xl font-bold text-[#111827]">
                    Skills Assessment
                  </h1>

                  <span className="px-3 py-1.5 rounded-full bg-[#cdbbff] text-[#642cff] text-[9px] font-medium">
                    Step 3 of 6
                  </span>
                </div>

                {/* STEP PROGRESS */}
                <div className="w-full h-1.5 bg-[#d7e2f5] rounded-full mt-2.5 overflow-hidden">
                  <div
                    className="h-full bg-[#7442e8] rounded-full"
                    style={{
                      width: "50%",
                    }}
                  />
                </div>

                {/* INTRO */}
                <div className="mt-3">
                  <h2 className="text-[22px] font-bold text-[#293a6d]">
                    Discover your strengths
                  </h2>

                  <p className="text-[10px] text-gray-600 leading-snug max-w-[650px]">
                    Rate each statement based on your own abilities
                    and experiences. There are no right or wrong
                    answers.
                  </p>
                </div>

                {/* RATING SCALE */}
                <div className="mt-3 rounded-lg border border-gray-300 bg-[#f6efe5] p-3">
                  <p className="text-[12px] font-semibold text-gray-700 mb-2">
                    Rating scale
                  </p>

                  <div className="grid grid-cols-5 gap-1.5">
                    {answerChoices.map((choice) => (
                      <div
                        key={choice.score}
                        className="rounded-md bg-white border border-gray-200 text-center py-2"
                      >
                        <p className="text-[11px] font-semibold text-[#642cff]">
                          {choice.score}
                        </p>

                        <p className="text-[8px] text-gray-600 mt-0.5 leading-tight">
                          {choice.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* QUESTION CARD */}
                <div className="mt-3 rounded-lg border border-[#293a6d] bg-white p-4">

                  {/* QUESTION HEADER */}
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-[14px] font-bold text-[#111827]">
                      {categoryName}
                    </h3>

                    <span className="text-[9px] text-gray-400 shrink-0">
                      Question {questionNumber} of {totalQuestions}
                    </span>
                  </div>

                  {/* QUESTION */}
                  <p className="text-[10px] text-[#111827] mt-3 leading-relaxed">
                    {questionText}
                  </p>

                  {/* ANSWERS */}
                  <div className="grid grid-cols-5 gap-2 mt-3">
                    {answerChoices.map((choice) => {
                      const selected =
                        currentAnswer?.score === choice.score;

                      return (
                        <button
                          key={choice.score}
                          type="button"
                          onClick={() =>
                            handleAnswer(choice.score)
                          }
                          className={`
                            h-8 rounded-full text-[11px] font-semibold
                            transition
                            ${
                              selected
                                ? "bg-[#d7c4ff] text-[#642cff]"
                                : "bg-[#e8e8e8] text-gray-600 hover:bg-[#dedede]"
                            }
                          `}
                        >
                          {choice.score}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* QUESTION PROGRESS */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[9px] text-gray-500 mb-1.5">
                    <span>
                      Question {questionNumber} of {totalQuestions}
                    </span>

                    <span>
                      {Math.round(questionProgress)}%
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-white/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7442e8] rounded-full transition-all duration-300"
                      style={{
                        width: `${questionProgress}%`,
                      }}
                    />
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
                  onClick={handleNext}
                  disabled={!currentAnswer || submitting}
                  className={`
                    px-6 py-2 rounded-md text-[10px] font-semibold
                    ${
                      currentAnswer && !submitting
                        ? "bg-[#642cff] text-white hover:bg-[#5420e0]"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }
                  `}
                >
                  {submitting
                    ? "Saving..."
                    : currentQuestion === totalQuestions - 1
                    ? "Continue →"
                    : "Next →"}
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