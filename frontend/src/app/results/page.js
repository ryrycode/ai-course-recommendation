"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ThinkerLogo from "@/components/ThinkerLogo";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function ResultsPage() {
  const [categoryResults, setCategoryResults] = useState([]);
  const [courseResults, setCourseResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const [aiExplanation, setAiExplanation] = useState("");
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState("");

  const [studentName, setStudentName] = useState("");
  const [email, setEmail] = useState("");

  const [sending, setSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState("");

  useEffect(() => {
    async function loadResults() {
      try {
        const attemptId =
          sessionStorage.getItem("thinkerAttemptId");

        const savedStudentInfo =
          sessionStorage.getItem("thinkerStudentInfo");

        if (savedStudentInfo) {
          const studentInfo = JSON.parse(savedStudentInfo);

          setStudentName(studentInfo.fullName || "");
          setEmail(studentInfo.email || "");
        }

        if (!attemptId) {
          console.error("Assessment attempt ID not found.");
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/assessment/attempts/${attemptId}/results`
        );

        if (!response.ok) {
          throw new Error("Failed to load assessment results.");
        }

        const data = await response.json();

        setCategoryResults(data.categories || []);
        setCourseResults(data.courses || []);

        // Retrieve the student's saved interests and preferences.
        const interests = JSON.parse(
          sessionStorage.getItem("thinkerInterests") || "{}"
        );

        const preferences = JSON.parse(
          sessionStorage.getItem("thinkerPreferences") || "{}"
        );

        // Request the AI-generated explanation.
        try {
          const aiResponse = await fetch(
            `${API_BASE_URL}/assessment/attempts/${attemptId}/explanation`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                interests,
                preferences,
              }),
            }
          );

          const aiData = await aiResponse.json();

          if (!aiResponse.ok) {
            throw new Error(
              aiData.detail || "Failed to generate AI explanation."
            );
          }

          setAiExplanation(aiData.explanation || "");

        } catch (error) {
          console.error("AI explanation error:", error);
          setAiError(error.message || "Unable to generate AI explanation.");

        } finally {
          setAiLoading(false);
        }

      } catch (error) {
        console.error("Failed to load results:", error);
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  // Top Recommendation
  const topCourse =
    courseResults.length > 0
      ? courseResults[0]
      : null;

  // Alternative Recommendations
  const alternativeCourses = courseResults.slice(1, 4);
  // Compatibility Score
  const compatibilityScore =
    topCourse?.compatibility ?? 0;

  const circleOffset =
    314 - (314 * compatibilityScore) / 100;

  const aiSectionTitles = [
  "Overall Assessment",
  "Top Recommendations",
  "Personalized Guidance",
  "Final Advice",
  ];

  const aiSections = aiSectionTitles.map((title) => {
    const marker = `${title}:`;
    const start = aiExplanation.indexOf(marker);

    if (start === -1) return null;

    let end = aiExplanation.length;

    aiSectionTitles.forEach((otherTitle) => {
      const nextStart = aiExplanation.indexOf(
        `${otherTitle}:`,
        start + marker.length
      );

      if (nextStart !== -1 && nextStart < end) {
        end = nextStart;
      }
    });

    const content = aiExplanation
      .slice(start + marker.length, end)
      .trim();

    const lines = content
      .split(/\r?\n/)
      .map((line) => line.replace(/\*\*/g, "").trim())
      .filter(Boolean);

    return { title, lines };
  }).filter(Boolean);

  // Send Recommendation Email
  async function handleSendResult() {
    setEmailError("");
    setEmailSent(false);

    if (!email.trim()) {
      setEmailError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    if (!topCourse) {
      setEmailError("Your recommendation is not available yet.");
      return;
    }

    setSending(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/email/send-result`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            recipient_email: email.trim(),
            student_name: studentName || "Student",
            recommendation: topCourse.course,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to send recommendation email."
        );
      }

      setEmailSent(true);

    } catch (error) {
      console.error("Email sending failed:", error);
      setEmailError(
        error.message || "Something went wrong while sending your email."
      );
    } finally {
      setSending(false);
    }
  }

  // Download / Save as PDF
  function handleDownloadPDF() {
    window.print();
  }

  return (
    <main className="min-h-screen bg-linear-to-r from-[#cdffd8] to-[#94b9ff] px-6 py-5">

      {/* Thinker Logo */}
      <div className="max-w-7xl mx-auto print:hidden">
        <ThinkerLogo />
      </div>

      {/* Demo Notice */}
      <div className="max-w-7xl mx-auto mb-6 print:hidden">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-center">
          <p className="text-sm font-semibold text-amber-800">
            Important Notice
          </p>

          <p className="text-sm text-amber-700 mt-1">
            Your results are intended to provide guidance based on your
            assessment responses. They do not guarantee admission or determine
            the course you must take. Please consider your personal interests,
            goals, and the admission requirements of your chosen institution
            before making your final decision.
          </p>
        </div>
      </div>

      {/* Main Results Container */}
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-lg p-8 md:p-12 print:shadow-none">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-[#293a6d]">
            Your Assessment Results
          </h1>

          <p className="mt-3 text-gray-500 text-base md:text-lg">
            Here are the courses that best match your strengths,
            interests, and assessment results.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-10 text-gray-500">
            Loading your assessment results...
          </div>
        )}

        {!loading && !topCourse && (
          <div className="text-center py-10 text-red-600">
            No course recommendations are available.
            Please complete your assessment again.
          </div>
        )}

        {!loading && topCourse && (
          <>
            {/* Results Grid */}
            <div className="grid lg:grid-cols-2 gap-8">

              {/* LEFT SIDE */}
              <div className="space-y-8">

                {/* Top Recommendation */}
                <div className="rounded-3xl bg-[#f7f9ff] p-8 border border-[#e3e8f5]">

                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    Your Top Recommendation
                  </p>

                  <h2 className="text-3xl md:text-4xl font-bold text-[#293a6d] mt-3 leading-tight">
                    {topCourse.course}
                  </h2>

                  <p className="mt-6 text-gray-600 font-medium">
                    Compatibility Score
                  </p>

                  {/* Score */}
                  <div className="flex items-center gap-8 mt-3">

                    {/* Circular Score */}
                    <div className="relative w-36 h-36 shrink-0">

                      <svg
                        className="w-full h-full -rotate-90"
                        viewBox="0 0 120 120"
                      >

                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="#dce4f7"
                          strokeWidth="12"
                        />

                        <circle
                          cx="60"
                          cy="60"
                          r="50"
                          fill="none"
                          stroke="#293a6d"
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray="314"
                          strokeDashoffset={circleOffset}
                        />

                      </svg>

                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <p className="text-4xl font-extrabold text-[#293a6d]">
                          {compatibilityScore}%
                        </p>

                        <p className="text-xs text-gray-500">
                          Match
                        </p>
                      </div>

                    </div>

                    <div>
                      <p className="text-gray-600 leading-relaxed">
                        Your assessment results show a strong alignment
                        with the skills and characteristics associated
                        with this program.
                      </p>
                    </div>

                  </div>

                </div>

                {/* Why This Course - AI Explanation */}
                <div className="rounded-3xl bg-[#f7f9ff] p-8 border border-[#e3e8f5]">

                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <h2 className="text-2xl font-bold text-[#293a6d]">
                      Why This Course?
                    </h2>

                    <span className="text-xs font-semibold bg-[#dff7e5] text-green-800 px-4 py-2 rounded-full">
                      AI-Powered Analysis
                    </span>
                  </div>

                  {aiLoading ? (
                    <div className="py-10 text-center">
                      <p className="text-[#293a6d] font-semibold">
                        Analyzing your assessment results...
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        Thinker is preparing your personalized explanation.
                      </p>
                    </div>

                  ) : aiError ? (
                    <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-5">
                      <p className="font-semibold text-red-700">
                        AI explanation unavailable
                      </p>
                      <p className="text-sm text-red-600 mt-2">
                        {aiError}
                      </p>
                    </div>

                  ) : aiSections.length > 0 ? (
                    <div className="mt-7 space-y-6">

                      {aiSections.map((section, index) => (
                        <div key={section.title}>

                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-xl bg-[#dce4f7] text-[#293a6d] flex items-center justify-center font-bold text-sm shrink-0">
                              {index + 1}
                            </div>

                            <h3 className="font-bold text-[#293a6d] text-lg">
                              {section.title}
                            </h3>
                          </div>

                          <div className="pl-11 space-y-3">

                            {section.lines.map((line, lineIndex) => {
                              const isBullet = /^[-•]\s*/.test(line);
                              const cleanLine = line.replace(/^[-•]\s*/, "");

                              return isBullet ? (
                                <div
                                  key={lineIndex}
                                  className="flex items-start gap-3"
                                >
                                  <span className="text-[#6b8acb] font-bold mt-1">
                                    •
                                  </span>

                                  <p className="text-gray-700 leading-relaxed">
                                    {cleanLine}
                                  </p>
                                </div>
                              ) : (
                                <p
                                  key={lineIndex}
                                  className="text-gray-700 leading-relaxed"
                                >
                                  {cleanLine}
                                </p>
                              );
                            })}

                          </div>

                          {index !== aiSections.length - 1 && (
                            <div className="border-b border-[#e3e8f5] mt-6" />
                          )}

                        </div>
                      ))}

                    </div>

                  ) : (
                    <p className="mt-6 text-gray-500">
                      No AI explanation is available.
                    </p>
                  )}

                </div>

              </div>

              {/* RIGHT SIDE */}
              <div className="space-y-8">

                {/* Alternative Recommendations */}
                <div className="rounded-3xl bg-[#f7f9ff] p-8 border border-[#e3e8f5]">

                  <h2 className="text-2xl font-bold text-[#293a6d]">
                    Alternative Recommendations
                  </h2>

                  <p className="text-gray-500 mt-2">
                    Other programs that may also suit your profile.
                  </p>

                  <div className="mt-6 space-y-4">

                    {alternativeCourses.length > 0 ? (
                      alternativeCourses.map((course, index) => (
                        <div
                          key={course.course}
                          className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 p-5"
                        >

                          <div className="flex items-center gap-4">

                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center font-bold ${
                                index === 0
                                  ? "bg-[#293a6d] text-white"
                                  : "bg-[#dce4f7] text-[#293a6d]"
                              }`}
                            >
                              {index + 1}
                            </div>

                            <div>
                              <h3 className="font-bold text-gray-800">
                                {course.course}
                              </h3>

                              <p className="text-sm text-gray-500">
                                Course compatibility
                              </p>
                            </div>

                          </div>

                          <p className="text-lg font-bold text-[#293a6d]">
                            {course.compatibility}%
                          </p>

                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">
                        No alternative recommendations available.
                      </p>
                    )}

                  </div>

                </div>

                {/* Career Opportunities */}
                <div className="rounded-3xl bg-[#293a6d] p-8 text-white">

                  <h2 className="text-2xl font-bold">
                    Career Opportunities
                  </h2>

                  <p className="text-blue-100 mt-2">
                    Possible career paths related to your recommended course.
                  </p>

                  <div className="grid sm:grid-cols-2 gap-3 mt-6">

                    <div className="bg-white/10 rounded-xl px-4 py-4">
                      <p className="font-semibold">
                        Software Developer
                      </p>
                    </div>

                    <div className="bg-white/10 rounded-xl px-4 py-4">
                      <p className="font-semibold">
                        Web Developer
                      </p>
                    </div>

                    <div className="bg-white/10 rounded-xl px-4 py-4">
                      <p className="font-semibold">
                        Systems Analyst
                      </p>
                    </div>

                    <div className="bg-white/10 rounded-xl px-4 py-4">
                      <p className="font-semibold">
                        IT Specialist
                      </p>
                    </div>

                  </div>

                </div>

              </div>

            </div>

            {/* Recommended Schools */}
            <div className="mt-10 rounded-3xl bg-[#f7f9ff] border border-[#e3e8f5] p-8">

              <h2 className="text-2xl font-bold text-[#293a6d]">
                Recommended Schools
              </h2>

              <p className="text-gray-500 mt-2">
                Schools offering your recommended program.
              </p>

              <div className="grid md:grid-cols-2 gap-5 mt-6">

                <div className="bg-white border border-gray-200 rounded-2xl p-6">

                  <h3 className="text-xl font-bold text-[#293a6d]">
                    Pamantasan ng Lungsod ng Muntinlupa
                  </h3>

                  <p className="text-gray-600 mt-3">
                    {topCourse.course}
                  </p>

                  <p className="text-sm text-gray-400 mt-2">
                    Poblacion, Muntinlupa City
                  </p>

                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6">

                  <h3 className="text-xl font-bold text-[#293a6d]">
                    STI College - Alabang
                  </h3>

                  <p className="text-gray-600 mt-3">
                    {topCourse.course}
                  </p>

                  <p className="text-sm text-gray-400 mt-2">
                    Alabang, Muntinlupa City
                  </p>

                </div>

              </div>

            </div>

            {/* Receive Your Result */}
            <div className="mt-10 bg-[#fffbed] rounded-3xl p-8 md:p-10 border border-[#eee8d8] print:hidden">

              <div className="grid md:grid-cols-2 gap-8 items-stretch">

                {/* Left Side */}
                <div className="flex flex-col justify-center px-2 md:px-5">

                  <h2 className="text-3xl md:text-4xl font-bold text-[#111827]">
                    Receive Your Result
                  </h2>

                  <p className="text-sm md:text-base text-gray-600 mt-2 max-w-sm">
                    Send your recommendation report directly to your email.
                  </p>

                  {/* Email */}
                  <div className="mt-7 max-w-md">

                    <label
                      htmlFor="result-email"
                      className="block text-sm font-semibold text-[#111827] mb-2"
                    >
                      Email Address
                    </label>

                    <input
                      id="result-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setEmailSent(false);
                        setEmailError("");
                      }}
                      placeholder="Enter your email address"
                      className="w-full h-10 rounded-full border text-black border-gray-500 bg-transparent px-5 text-sm outline-none focus:border-[#293a6d]"
                    />

                  </div>

                  {/* Error Message */}
                  {emailError && (
                    <p className="mt-3 text-sm text-red-600">
                      {emailError}
                    </p>
                  )}

                  {/* Send Button */}
                  <button
                    type="button"
                    onClick={handleSendResult}
                    disabled={sending}
                    className="mt-6 w-full max-w-md h-10 rounded-full bg-[#5b5b63] text-white text-xs font-bold hover:bg-[#48484f] transition disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {sending ? "SENDING..." : "SEND RESULT"}
                  </button>

                  {/* OR */}
                  <p className="text-center text-xs text-gray-500 my-3 max-w-md">
                    or
                  </p>

                  {/* Download PDF */}
                  <button
                    type="button"
                    onClick={handleDownloadPDF}
                    className="w-full max-w-md h-10 rounded-full border border-gray-500 bg-transparent text-[#111827] text-xs font-bold hover:bg-white transition"
                  >
                    DOWNLOAD PDF
                  </button>

                </div>

                {/* Right Side - Email Status Panel */}
                <div className="bg-[#9ac39d] rounded-2xl min-h-[300px] flex flex-col items-center justify-center text-center px-6">

                  {/* Check Circle */}
                  <div className="w-20 h-20 rounded-full border-[5px] border-[#8cff00] flex items-center justify-center">

                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10 25L20 35L39 14"
                        stroke="#8cff00"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                  </div>

                  <h3 className="mt-5 text-xl md:text-2xl font-bold text-[#8cff00]">
                    {emailSent ? (
                      <>
                        Recommendation sent
                        <br />
                        successfully!
                      </>
                    ) : (
                      <>
                        Your recommendation
                        <br />
                        is ready!
                      </>
                    )}
                  </h3>

                  <p className="text-sm text-[#293a6d] mt-2">
                    {emailSent
                      ? `Please check ${email} for your results.`
                      : "Enter your email address to receive your results."}
                  </p>

                  {/* Envelope */}
                  <div className="relative mt-5">

                    <div className="w-28 h-20 bg-[#ffd166] border-[4px] border-black rounded-lg relative overflow-hidden">

                      <div
                        className="absolute left-1/2 top-[-2px] w-[70px] h-[70px] border-b-[4px] border-r-[4px] border-black transform -translate-x-1/2 rotate-45"
                      />

                      <div className="absolute left-1 bottom-1 w-12 h-[3px] bg-black rotate-[38deg]" />
                      <div className="absolute right-1 bottom-1 w-12 h-[3px] bg-black -rotate-[38deg]" />

                    </div>

                    <div className="absolute -right-3 -bottom-3 w-10 h-10 rounded-full bg-[#8cff00] flex items-center justify-center">

                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M5 12L10 17L20 7"
                          stroke="#ffffff"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                    </div>

                  </div>

                </div>

              </div>

            </div>
          </>
        )}

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border-l-4 border-yellow-500 rounded-xl p-5">

          <p className="text-sm text-gray-700">
            <strong>Note:</strong> These recommendations are intended
            to provide guidance based on the assessment results.
            Students should verify program availability and admission
            requirements directly with the institution.
          </p>

        </div>

        {/* Bottom Button */}
        <div className="flex justify-center mt-10 print:hidden">

          <Link href="/student">
            <button
              type="button"
              className="rounded-full bg-[#293a6d] px-10 py-3 text-sm font-bold text-white transition hover:bg-[#1f2d59]"
            >
              Take Assessment Again
            </button>
          </Link>

        </div>

      </div>

    </main>
  );
}