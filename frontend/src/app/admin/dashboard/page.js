"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminStatCard from "@/components/AdminStatCard";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Dashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token = sessionStorage.getItem("thinkerAdminToken");
      const storedUser = sessionStorage.getItem("thinkerAdminUser");

      if (!token || !storedUser) {
        router.replace("/admin/login");
        return;
      }

      let currentUser;

      try {
        currentUser = JSON.parse(storedUser);
      } catch {
        sessionStorage.removeItem("thinkerAdminUser");
        sessionStorage.removeItem("thinkerAdminToken");
        router.replace("/admin/login");
        return;
      }

      setUser(currentUser);

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      async function fetchData(endpoint) {
        const response = await fetch(`${API_URL}${endpoint}`, {
          headers,
        });

        if (response.status === 401) {
          sessionStorage.removeItem("thinkerAdminToken");
          sessionStorage.removeItem("thinkerAdminUser");
          router.replace("/admin/login");
          throw new Error("Your session has expired. Please log in again.");
        }

        if (!response.ok) {
          throw new Error(`Unable to load ${endpoint}`);
        }

        return response.json();
      }

      try {
        const requests = [
          fetchData("/courses/"),
          fetchData("/assessment/questions"),
          fetchData("/schools/"),
        ];

        if (currentUser.role === "SUPER_ADMIN") {
          requests.push(fetchData("/users/"));
        } else {
          requests.push(fetchData("/students/"));
        }

        const [courses, questions, schools, fourthData] =
          await Promise.all(requests);

        const school = schools.find(
          (item) => item.id === currentUser.school_id
        );

        if (currentUser.role === "SUPER_ADMIN") {
          setStats({
            schools: schools.length,
            staff: fourthData.length,
            questions: questions.length,
            courses: courses.length,
          });
        } else {
          setStats({
            students: fourthData.length,
            courses: courses.length,
            questions: questions.length,
            school: school?.name || "Assigned School",
          });
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  if (!user) {
    return null;
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const isSchoolAdmin = user.role === "SCHOOL_ADMIN";
  const isGuidanceCounselor =
    user.role === "GUIDANCE_COUNSELOR";

  const roleName = {
    SUPER_ADMIN: "Super Admin",
    SCHOOL_ADMIN: "School Admin",
    GUIDANCE_COUNSELOR: "Guidance Counselor",
  };

  return (
    <>
      <div>
        <h1 className="text-4xl font-bold text-[#293a6d]">
          {isSuperAdmin
            ? "Thinker Platform Administration"
            : isSchoolAdmin
            ? "School Administration"
            : "Guidance Counselor Dashboard"}
        </h1>

        <p className="text-gray-600 mt-2">
          Welcome, {user.name}. You are logged in as{" "}
          {roleName[user.role] || user.role}.
        </p>
      </div>

      {error && (
        <p className="text-red-600 mt-6">{error}</p>
      )}

      {/* Platform Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">

        {loading ? (
          <p className="text-gray-500 col-span-full">
            Loading dashboard information...
          </p>
        ) : (
          <>
            {isSuperAdmin ? (
              <>
                <AdminStatCard
                  title="Schools"
                  value={stats.schools ?? 0}
                  icon="🏫"
                />

                <AdminStatCard
                  title="Staff Accounts"
                  value={stats.staff ?? 0}
                  icon="👥"
                />

                <AdminStatCard
                  title="Questions"
                  value={stats.questions ?? 0}
                  icon="📋"
                />

                <AdminStatCard
                  title="Courses"
                  value={stats.courses ?? 0}
                  icon="🎓"
                />
              </>
            ) : (
              <>
                <AdminStatCard
                  title="Students"
                  value={stats.students ?? 0}
                  icon="👥"
                />

                <AdminStatCard
                  title="Available Courses"
                  value={stats.courses ?? 0}
                  icon="🎓"
                />

                <AdminStatCard
                  title="Assessment Questions"
                  value={stats.questions ?? 0}
                  icon="📋"
                />

                <AdminStatCard
                  title="Assigned School"
                  value={stats.school ?? "Loading"}
                  icon="🏫"
                />
              </>
            )}
          </>
        )}

      </div>

      {/* Quick Actions */}
      <div className="mt-10">

        <h2 className="text-2xl font-bold text-[#293a6d]">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">

          {isSuperAdmin && (
            <>
              <Link
                href="/admin/schools"
                className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
              >
                Manage Schools
              </Link>

              <Link
                href="/admin/users"
                className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
              >
                Manage Staff Accounts
              </Link>

              <Link
                href="/admin/questions"
                className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
              >
                Manage Questions
              </Link>

              <Link
                href="/admin/courses"
                className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
              >
                Manage Courses
              </Link>

              <Link
                href="/admin/criteria"
                className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
              >
                Recommendation Criteria
              </Link>
            </>
          )}

          {isSchoolAdmin && (
            <Link
              href="/admin/courses"
              className="bg-blue-900 hover:bg-[#293a6d] text-white p-5 rounded-xl text-center"
            >
              View School Courses
            </Link>
          )}

          {isGuidanceCounselor && (
            <p className="text-gray-600 col-span-full">
              You can access student information and
              assessment-related records assigned to your school.
            </p>
          )}

        </div>

      </div>
    </>
  );
}