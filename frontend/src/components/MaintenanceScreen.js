"use client";

export default function MaintenanceScreen({ platformName = "Thinker" }) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-[#cdffd8] to-[#94b9ff] flex items-center justify-center px-6">
      <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full p-10 text-center">

        <div className="text-6xl mb-6">
          🛠️
        </div>

        <h1 className="text-3xl font-bold text-[#293a6d]">
          We'll Be Back Soon!
        </h1>

        <p className="text-gray-600 mt-4 leading-relaxed">
          {platformName} is currently undergoing scheduled
          maintenance. We're working to improve your experience.
        </p>

        <div className="mt-8 bg-blue-50 rounded-xl p-5">
          <p className="text-[#293a6d] font-semibold">
            What can you do?
          </p>

          <p className="text-sm text-gray-600 mt-2">
            Please check back later. Thank you for your patience
            and understanding.
          </p>
        </div>

        <p className="text-sm text-gray-400 mt-8">
          {platformName} Platform
        </p>

      </div>
    </main>
  );
}