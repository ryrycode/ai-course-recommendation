"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ThinkerLogo from "@/components/ThinkerLogo";

const API_BASE_URL = "http://127.0.0.1:8000";

export default function ResultsPage() {
  const [categoryResults, setCategoryResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadResults() {
      try {
        const attemptId =
          sessionStorage.getItem("thinkerAttemptId");

        if (!attemptId) {
          console.error("Assessment attempt ID not found.");
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/assessment/attempts/${attemptId}/results`
        );

        if (!response.ok) {
          throw new Error("Failed to load assessment results");
        }

        const data = await response.json();

        setCategoryResults(data.categories || []);
      } catch (error) {
        console.error(
          "Failed to load results:",
          error
        );
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  const topCategory =
    categoryResults.length > 0
      ? categoryResults[0]
      : null;

  const compatibilityScore =
    topCategory?.percentage ?? 0;

  const circleOffset =
    314 - (314 * compatibilityScore) / 100;

  return (
    <main className="min-h-screen bg-linear-to-r from-[#cdffd8] to-[#94b9ff] px-6 py-5">

      {/* Thinker Logo */}
      <div className="max-w-7xl mx-auto">
        <ThinkerLogo />
      </div>

      {/* Demo Notice */}
      <div className="max-w-7xl mx-auto mb-6">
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
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-lg p-8 md:p-12">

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
                Bachelor of Science in Information Technology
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

                    {/* Background Circle */}
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#dce4f7"
                      strokeWidth="12"
                    />

                    {/* Progress Circle */}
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

                  {/* Percentage in the middle */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-4xl font-extrabold text-[#293a6d]">
                      {loading ? "—" : `${compatibilityScore}%`}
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

            {/* Why This Course */}
            <div className="rounded-3xl bg-[#f7f9ff] p-8 border border-[#e3e8f5]">

              <h2 className="text-2xl font-bold text-[#293a6d]">
                Why This Course?
              </h2>

              <div className="mt-6 space-y-4">

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#dff7e5] flex items-center justify-center text-green-700 font-bold shrink-0">
                    ✓
                  </div>

                  <p className="text-gray-700 pt-1">
                    Strong analytical and logical thinking skills
                  </p>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#dff7e5] flex items-center justify-center text-green-700 font-bold shrink-0">
                    ✓
                  </div>

                  <p className="text-gray-700 pt-1">
                    Good alignment with technology-related tasks
                  </p>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 rounded-full bg-[#dff7e5] flex items-center justify-center text-green-700 font-bold shrink-0">
                    ✓
                  </div>

                  <p className="text-gray-700 pt-1">
                    Strong problem-solving and technical potential
                  </p>
                </div>

              </div>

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

                {/* Recommendation 1 */}
                <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 p-5">

                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-[#293a6d] text-white flex items-center justify-center font-bold">
                      1
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800">
                        BS Computer Science
                      </h3>

                      <p className="text-sm text-gray-500">
                        Strong technical alignment
                      </p>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-[#293a6d]">
                    88%
                  </p>

                </div>

                {/* Recommendation 2 */}
                <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 p-5">

                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-[#dce4f7] text-[#293a6d] flex items-center justify-center font-bold">
                      2
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800">
                        BS Information Systems
                      </h3>

                      <p className="text-sm text-gray-500">
                        Good technology and business fit
                      </p>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-[#293a6d]">
                    84%
                  </p>

                </div>

                {/* Recommendation 3 */}
                <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-200 p-5">

                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-[#dce4f7] text-[#293a6d] flex items-center justify-center font-bold">
                      3
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-800">
                        BS Business Administration
                      </h3>

                      <p className="text-sm text-gray-500">
                        Strong organizational potential
                      </p>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-[#293a6d]">
                    81%
                  </p>

                </div>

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
                Bachelor of Science in Information Technology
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
                Bachelor of Science in Information Technology
              </p>

              <p className="text-sm text-gray-400 mt-2">
                Alabang, Muntinlupa City
              </p>

            </div>

          </div>

        </div>

        {/* Receive Your Result */}
        <div className="mt-10 bg-[#fffbed] rounded-3xl p-8 md:p-10 border border-[#eee8d8]">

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
                  placeholder=""
                  className="w-full h-10 rounded-full border border-gray-500 bg-transparent px-5 text-sm outline-none focus:border-[#293a6d]"
                />

              </div>

              {/* Send Button */}
              <button
                type="button"
                className="mt-6 w-full max-w-md h-10 rounded-full bg-[#5b5b63] text-white text-xs font-bold hover:bg-[#48484f] transition"
              >
                SEND RESULT
              </button>

              {/* OR */}
              <p className="text-center text-xs text-gray-500 my-3 max-w-md">
                or
              </p>

              {/* Download PDF */}
              <button
                type="button"
                className="w-full max-w-md h-10 rounded-full border border-gray-500 bg-transparent text-[#111827] text-xs font-bold hover:bg-white transition"
              >
                DOWNLOAD PDF
              </button>

            </div>

            {/* Right Side - Success Panel */}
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
                Recommendation sent
                <br />
                successfully!
              </h3>

              <p className="text-sm text-[#293a6d] mt-2">
                Please check your email inbox.
              </p>

              {/* Envelope */}
              <div className="relative mt-5">

                <div className="w-28 h-20 bg-[#ffd166] border-[4px] border-black rounded-lg relative overflow-hidden">

                  {/* Envelope flap */}
                  <div
                    className="absolute left-1/2 top-[-2px] w-[70px] h-[70px] border-b-[4px] border-r-[4px] border-black transform -translate-x-1/2 rotate-45"
                  />

                  {/* Bottom envelope lines */}
                  <div className="absolute left-1 bottom-1 w-12 h-[3px] bg-black rotate-[38deg]" />
                  <div className="absolute right-1 bottom-1 w-12 h-[3px] bg-black -rotate-[38deg]" />

                </div>

                {/* Small Check */}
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
        <div className="flex justify-center mt-10">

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