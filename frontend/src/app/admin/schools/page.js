"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function SchoolsPage() {
  const router = useRouter();

  const [schools, setSchools] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  async function apiRequest(endpoint, options = {}) {
    const token = sessionStorage.getItem("thinkerAdminToken");

    if (!token) {
      router.replace("/admin/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (response.status === 401) {
      sessionStorage.removeItem("thinkerAdminToken");
      sessionStorage.removeItem("thinkerAdminUser");
      router.replace("/admin/login");
      throw new Error("Your session has expired. Please log in again.");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || "Something went wrong. Please try again."
      );
    }

    return data;
  }

  async function loadSchools() {
    const data = await apiRequest("/schools/");
    setSchools(data);
  }

  useEffect(() => {
    async function initializePage() {
      try {
        const currentUser = await apiRequest("/auth/me");
        setUser(currentUser);

        await loadSchools();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, []);

  function openAddModal() {
    setEditingId(null);
    setSchoolName("");
    setSchoolCode("");
    setShowModal(true);
  }

  function openEditModal(school) {
    setEditingId(school.id);
    setSchoolName(school.name);
    setSchoolCode(school.school_code);
    setShowModal(true);
  }

  async function handleSaveSchool() {
    if (!schoolName.trim() || !schoolCode.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const body = {
        name: schoolName.trim(),
        school_code: schoolCode.trim().toUpperCase(),
      };

      if (editingId !== null) {
        const currentSchool = schools.find(
          (school) => school.id === editingId
        );

        await apiRequest(`/schools/${editingId}`, {
          method: "PUT",
          body: JSON.stringify({
            ...body,
            status: currentSchool.status,
          }),
        });
      } else {
        await apiRequest("/schools/", {
          method: "POST",
          body: JSON.stringify(body),
        });
      }

      await loadSchools();

      setSchoolName("");
      setSchoolCode("");
      setEditingId(null);
      setShowModal(false);

      alert(
        editingId !== null
          ? "School updated successfully."
          : "School added successfully."
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleToggleStatus(school) {
    const newStatus =
      school.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "Inactive" ? "deactivate" : "activate"
      } ${school.name}?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/schools/${school.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: school.name,
          school_code: school.school_code,
          status: newStatus,
        }),
      });

      await loadSchools();

      alert(`School ${newStatus.toLowerCase()} successfully.`);
    } catch (err) {
      alert(err.message);
    }
  }

  const filteredSchools = schools.filter((school) => {
    const search = searchTerm.toLowerCase();

    return (
      school.name.toLowerCase().includes(search) ||
      school.school_code.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="p-8 text-gray-600">
        Loading schools...
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="p-8 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[#293a6d]">
            School Management
          </h1>

          <p className="mt-2 text-gray-600">
            Manage the schools registered in the Thinker platform.
          </p>
        </div>

        {isSuperAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="rounded-lg bg-blue-900 px-6 py-3 text-sm font-bold text-white hover:bg-[#293a6d]"
          >
            + Add School
          </button>
        )}
      </div>

      {/* SEARCH */}
      <div className="mt-8">
        <input
          type="text"
          placeholder="Search schools..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 focus:border-[#293a6d]"
        />
      </div>

      {/* SCHOOL TABLE */}
      <div className="mt-6 overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-900 text-white">
              <tr>
                <th className="p-4 text-left text-sm">
                  School
                </th>

                <th className="p-4 text-left text-sm">
                  School Code
                </th>

                <th className="p-4 text-left text-sm">
                  Status
                </th>

                <th className="p-4 text-center text-sm">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredSchools.map((school) => (
                <tr
                  key={school.id}
                  className="border-b text-gray-800"
                >
                  <td className="p-4 font-semibold">
                    {school.name}
                  </td>

                  <td className="p-4">
                    {school.school_code}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        school.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {school.status}
                    </span>
                  </td>

                  <td className="space-x-4 p-4 text-center">
                    {isSuperAdmin ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(school)}
                          className="text-blue-600 hover:underline"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(school)}
                          className={
                            school.status === "Active"
                              ? "text-red-600 hover:underline"
                              : "text-green-600 hover:underline"
                          }
                        >
                          {school.status === "Active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </>
                    ) : (
                      <span className="text-sm text-gray-400">
                        View only
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredSchools.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-8 text-center text-gray-600"
                  >
                    No schools found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && isSuperAdmin && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-[550px] rounded-xl bg-white p-8 text-gray-800 shadow-lg">
            <h2 className="text-2xl font-bold text-green-700">
              {editingId !== null
                ? "Edit School"
                : "Add School"}
            </h2>

            {/* SCHOOL NAME */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                School Name
              </label>

              <input
                type="text"
                value={schoolName}
                onChange={(event) =>
                  setSchoolName(event.target.value)
                }
                placeholder="Enter school name"
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* SCHOOL CODE */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                School Code
              </label>

              <input
                type="text"
                value={schoolCode}
                onChange={(event) =>
                  setSchoolCode(event.target.value.toUpperCase())
                }
                placeholder="Enter school code"
                className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* ACTIONS */}
            <div className="mt-8 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border px-6 py-3 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveSchool}
                className="rounded-lg bg-green-700 px-6 py-3 text-white hover:bg-green-800"
              >
                {editingId !== null ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}