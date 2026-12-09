"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import MaintenanceScreen from "./MaintenanceScreen";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function MaintenanceGuard({ children }) {
  const pathname = usePathname();

  const [loading, setLoading] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [platformName, setPlatformName] = useState("Thinker");

  const isAdminPage = pathname.startsWith("/admin");

  useEffect(() => {
    let active = true;

    async function checkMaintenance() {
      // Admin pages must remain accessible.
      if (isAdminPage) {
        setLoading(false);
        setMaintenance(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/settings/maintenance-status`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Unable to check platform status.");
        }

        const data = await response.json();

        if (active) {
          setMaintenance(data.maintenance_mode);
          setPlatformName(data.platform_name || "Thinker");
        }
      } catch (error) {
        console.error("Maintenance check failed:", error);

        if (active) {
          // Fail closed: don't expose student pages if status
          // cannot be verified.
          setMaintenance(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    setLoading(!isAdminPage);
    checkMaintenance();

    return () => {
      active = false;
    };
  }, [pathname, isAdminPage]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-gray-500">Checking platform availability...</p>
      </div>
    );
  }

  if (maintenance && !isAdminPage) {
    return <MaintenanceScreen platformName={platformName} />;
  }

  return children;
}