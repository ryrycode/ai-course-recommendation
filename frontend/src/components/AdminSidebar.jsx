"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = sessionStorage.getItem("thinkerAdminToken");
    const storedUser = sessionStorage.getItem("thinkerAdminUser");

    if (!token || !storedUser) {
      router.replace("/admin/login");
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch {
      sessionStorage.removeItem("thinkerAdminToken");
      sessionStorage.removeItem("thinkerAdminUser");
      router.replace("/admin/login");
    }
  }, [router]);

  if (!user) return null;

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const isSchoolAdmin = user.role === "SCHOOL_ADMIN";
  const isGuidanceCounselor =
    user.role === "GUIDANCE_COUNSELOR";

  const menuItems = [
    {
      label: "📊 Dashboard",
      href: "/admin/dashboard",
      visible: true,
    },
    {
      label: "❓ Questions",
      href: "/admin/questions",
      visible: isSuperAdmin,
    },
    {
      label: "🎓 Courses",
      href: "/admin/courses",
      visible: isSuperAdmin || isSchoolAdmin,
    },
    {
      label: "🏫 Schools",
      href: "/admin/schools",
      visible: isSuperAdmin,
    },
    {
      label: "👥 Staff Accounts",
      href: "/admin/users",
      visible: isSuperAdmin,
    },
    {
      label: "⚙ Recommendation Criteria",
      href: "/admin/criteria",
      visible: isSuperAdmin,
    },
    {
      label: "⚙️ Settings",
      href: "/admin/settings",
      visible: true,
    },
    {
      label: "👤 My Profile",
      href: "/admin/profile",
      visible: true,
    },
  ];

  function handleLogout() {
    sessionStorage.removeItem("thinkerAdminToken");
    sessionStorage.removeItem("thinkerAdminUser");
    router.replace("/admin/login");
  }

  return (
    <aside className="w-72 bg-green-700 text-white min-h-screen p-8 flex flex-col">

      <div>
        <h1 className="text-3xl font-bold">
          Thinker
        </h1>

        <p className="text-green-100 mt-2">
          Staff Portal
        </p>

        <div className="mt-6 border-t border-green-500 pt-4">
          <p className="font-semibold">{user.name}</p>
          <p className="text-green-100 text-sm mt-1">
            {isSuperAdmin
              ? "Super Admin"
              : isSchoolAdmin
              ? "School Admin"
              : isGuidanceCounselor
              ? "Guidance Counselor"
              : user.role}
          </p>
        </div>
      </div>

      <nav className="mt-10 space-y-4 flex-1">
        {menuItems
          .filter((item) => item.visible)
          .map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block hover:text-green-200 ${
                  isActive
                    ? "font-bold text-green-200"
                    : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="block w-full text-left hover:text-green-200 mt-10"
      >
        🚪 Logout
      </button>

    </aside>
  );
}