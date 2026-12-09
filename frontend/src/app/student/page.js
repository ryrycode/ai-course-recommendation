"use client";

import { useState } from "react";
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

export default function StudentPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    currentSchool: "",
    strand: "",
    collegeYear: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleContinue() {
    if (
      !formData.fullName ||
      !formData.email ||
      !formData.currentSchool ||
      !formData.strand ||
      !formData.collegeYear
    ) {
      alert("Please complete all fields.");
      return;
    }

    try {
      const API_BASE_URL =
        process.env.NEXT_PUBLIC_API_URL ||
        "http://127.0.0.1:8000";

      console.log("Creating student...");

      const studentResponse = await fetch(
        `${API_BASE_URL}/students/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            full_name: formData.fullName,
            email: formData.email,
            current_school: formData.currentSchool,
            strand: formData.strand,
            college_year: Number(formData.collegeYear),
          }),
        }
      );

      if (!studentResponse.ok) {
        const errorText = await studentResponse.text();
        console.error("Failed to create student:", errorText);
        alert("Failed to save student information.");
        return;
      }

      const student = await studentResponse.json();

      console.log("Student created:", student);

      sessionStorage.setItem(
        "thinkerStudentInfo",
        JSON.stringify(formData)
      );

      sessionStorage.setItem(
        "thinkerStudentId",
        String(student.id)
      );

      router.push("/student/interests");
    } catch (error) {
      console.error("Error creating student:", error);
      alert("Unable to connect to the backend.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f4f6] px-2 py-2">

      {/* Main Portal */}
      <div className="min-h-[calc(100vh-16px)] bg-white shadow-sm">

        {/* Header */}
        <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-4">

          <div className="flex items-center">
            <ThinkerLogo />
          </div>

          <div className="text-[9px] text-[#293a6d] font-semibold bg-[#dff7cf] px-3 py-1 rounded-full">
            Assessment Mode
          </div>

        </header>

        {/* Main Content */}
        <div className="flex min-h-[calc(100vh-104px)]">

          {/* Sidebar */}
          <aside className="w-[135px] md:w-[155px] bg-[#f5f5f5] border-r border-gray-200 p-2 hidden sm:block">

            <p className="text-[8px] text-gray-500 font-medium px-2 mb-2">
              COURSE ASSESSMENT
            </p>

            <div className="space-y-2">

              {steps.map((step) => {
                const active = step.number === 1;
                const completed = step.number < 1;

                return (
                  <div
                    key={step.number}
                    className={`rounded-lg p-2 ${
                      active
                        ? "bg-[#d8d2ff]"
                        : "bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-2">

                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-lg font-bold ${
                          active
                            ? "bg-[#5420e8] text-white"
                            : completed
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
          <section className="flex-1 min-h-0 flex flex-col bg-linear-to-br from-[#c8f7d7] via-[#b9e4ef] to-[#93b7ff]">

            {/* Content */}
            <div className="flex-1 min-h-0 px-5 md:px-8 pt-5 flex flex-col">

              {/* Breadcrumb + Step */}
              <div className="flex items-center justify-between">

                <p className="text-[8px] text-[#111827] uppercase">
                  Home / Assessment / Personal Information
                </p>

                <span className="text-[8px] bg-[#8db8ff] text-[#293a6d] px-2 py-1 rounded-full">
                  Step 1 of 6
                </span>

              </div>

              {/* Page Title */}
              <h1 className="text-lg md:text-xl font-bold text-[#111827] mt-1">
                Personal Information
              </h1>

              {/* Progress */}
              <div className="w-full h-1.5 bg-white/70 rounded-full mt-2 overflow-hidden">
                <div className="w-[16.66%] h-full bg-[#54b9e8] rounded-full" />
              </div>

              {/* Introduction */}
              <div className="mt-2">

                <h2 className="text-xl md:text-2xl font-bold text-[#293a6d]">
                  Let&apos;s get to know you.
                </h2>

                <p className="text-[9px] text-[#293a6d]">
                  Tell us a little about yourself before we begin your
                  course assessment.
                </p>

              </div>

              {/* Form Card */}
              <div className="mt-2 bg-white rounded-xl border border-[#293a6d] p-3 md:p-4">

                <h3 className="text-sm font-bold text-[#111827]">
                  Basic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 mt-2">

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-[8px] font-medium text-gray-700 mb-1"
                    >
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full h-7 rounded-full border border-[#293a6d] bg-white px-3 text-[8px] outline-none focus:ring-1 focus:ring-[#293a6d]"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-[8px] font-medium text-gray-700 mb-1"
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className="w-full h-7 rounded-full border border-[#293a6d] bg-white px-3 text-[8px] outline-none focus:ring-1 focus:ring-[#293a6d]"
                    />
                  </div>

                  {/* Current School */}
                  <div>
                    <label
                      htmlFor="currentSchool"
                      className="block text-[8px] font-medium text-gray-700 mb-1"
                    >
                      Current School
                    </label>

                    <input
                      id="currentSchool"
                      name="currentSchool"
                      type="text"
                      value={formData.currentSchool}
                      onChange={handleChange}
                      placeholder="Enter your school"
                      className="w-full h-7 rounded-full border border-[#293a6d] bg-white px-3 text-[8px] outline-none focus:ring-1 focus:ring-[#293a6d]"
                    />
                  </div>

                  {/* Strand */}
                  <div>
                    <label
                      htmlFor="strand"
                      className="block text-[8px] font-medium text-gray-700 mb-1"
                    >
                      Senior High School Strand
                    </label>

                    <input
                      id="strand"
                      name="strand"
                      type="text"
                      value={formData.strand}
                      onChange={handleChange}
                      placeholder="Enter your strand"
                      className="w-full h-7 rounded-full border border-[#293a6d] bg-white px-3 text-[8px] outline-none focus:ring-1 focus:ring-[#293a6d]"
                    />
                  </div>

                  {/* College Year */}
                  <div>
                    <label
                      htmlFor="collegeYear"
                      className="block text-[8px] font-medium text-gray-700 mb-1"
                    >
                      Expected College Entry Year
                    </label>

                    <input
                      id="collegeYear"
                      name="collegeYear"
                      type="number"
                      value={formData.collegeYear}
                      onChange={handleChange}
                      placeholder="Enter your year"
                      className="w-full h-7 rounded-full border border-[#293a6d] bg-white px-3 text-[8px] outline-none focus:ring-1 focus:ring-[#293a6d]"
                    />
                  </div>

                </div>

              </div>

              {/* Why We Ask */}
              <div className="mt-3">

                <h3 className="text-[9px] font-bold text-[#111827]">
                  Why do we ask this?
                </h3>

                <p className="text-[8px] text-gray-700 leading-relaxed max-w-3xl mt-1">
                  Your academic background helps provide additional
                  context when evaluating possible college programs.
                  It does not automatically determine your recommended
                  course.
                </p>

              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-4">

                <button
                  type="button"
                  disabled
                  className="rounded-full bg-white/40 text-gray-400 px-4 py-1.5 text-[8px] font-semibold cursor-not-allowed"
                >
                  ← Previous
                </button>

                <span className="text-[8px] text-gray-500">
                  Page 1 of 6
                </span>

                <button
                  type="button"
                  onClick={handleContinue}
                  className={`rounded-full px-4 py-1.5 text-[8px] font-bold text-white transition ${
                    formData.fullName &&
                    formData.email &&
                    formData.currentSchool &&
                    formData.strand &&
                    formData.collegeYear
                      ? "bg-[#293a6d] hover:bg-[#1f2d59]"
                      : "bg-gray-400 cursor-not-allowed"
                  }`}
                >
                  Continue →
                </button>

              </div>

            </div>

          </section>

        </div>

        {/* Footer */}
        <footer className="h-8 border-t border-gray-200 bg-white px-4 flex items-center justify-between">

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