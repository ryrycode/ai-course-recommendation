"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function CriteriaPage() {
  const router = useRouter();

  const [criteriaList, setCriteriaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [criterionName, setCriterionName] = useState("");
  const [description, setDescription] = useState("");

  async function apiRequest(endpoint, options = {}) {
    const token = sessionStorage.getItem("thinkerAdminToken");

    if (!token) {
      router.replace("/admin/login");
      throw new Error("Session expired. Please log in again.");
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
      throw new Error("Session expired. Please log in again.");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.detail || "Something went wrong."
      );
    }

    return data;
  }

  async function loadCriteria() {
    const data = await apiRequest("/assessment/categories");
    setCriteriaList(data);
  }

  useEffect(() => {
    async function initializePage() {
      try {
        const currentUser = await apiRequest("/auth/me");

        if (currentUser.role !== "SUPER_ADMIN") {
          router.replace("/admin/dashboard");
          return;
        }

        await loadCriteria();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, []);

  function openEditModal(item) {
    setEditingId(item.id);
    setCriterionName(item.name);
    setDescription(item.description || "");
    setShowModal(true);
  }

  async function handleSaveCriterion() {
    if (!criterionName.trim()) {
      alert("Please enter a category name.");
      return;
    }

    try {
      const existingCategory = criteriaList.find(
        (item) => item.id === editingId
      );

      await apiRequest(`/assessment/categories/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({
          name: criterionName.trim(),
          description: description.trim(),
          active: existingCategory.active,
        }),
      });

      await loadCriteria();

      setShowModal(false);
      setEditingId(null);
      setCriterionName("");
      setDescription("");

      alert("Assessment category updated successfully.");
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <div className="p-8 text-gray-600">
        Loading recommendation criteria...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <>
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold text-[#293a6d]">
          Recommendation Criteria
        </h1>

        <p className="mt-2 text-gray-600">
          Manage the six assessment categories used by Thinker
          to evaluate student skills.
        </p>
      </div>

      {/* INFORMATION */}
      <div className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-bold text-[#293a6d]">
          How Recommendation Scoring Works
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-gray-700">
          Course compatibility percentages are calculated using
          the student's six Skills Assessment categories and
          the course-specific weights configured in Courses
          Management. Interests and preferences are used only
          to personalize the AI-generated explanation.
        </p>
      </div>

      {/* CRITERIA TABLE */}
      <div className="mt-8 overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-900 text-white">
              <tr>
                <th className="p-4 text-left">
                  Assessment Category
                </th>

                <th className="p-4 text-left">
                  Description
                </th>

                <th className="p-4 text-center">
                  Status
                </th>

                <th className="p-4 text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {criteriaList.map((item) => (
                <tr
                  key={item.id}
                  className="border-b text-gray-800"
                >
                  <td className="p-4 font-semibold">
                    {item.name}
                  </td>

                  <td className="p-4">
                    {item.description || "No description provided."}
                  </td>

                  <td className="p-4 text-center">
                    <span
                      className={
                        item.active
                          ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
                          : "rounded-full bg-gray-200 px-3 py-1 text-xs font-semibold text-gray-600"
                      }
                    >
                      {item.active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <button
                      onClick={() => openEditModal(item)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}

              {criteriaList.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-8 text-center text-gray-600"
                  >
                    No assessment categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-[550px] rounded-xl bg-white p-8 text-gray-800 shadow-lg">
            <h2 className="text-2xl font-bold text-green-700">
              Edit Assessment Category
            </h2>

            {/* CATEGORY NAME */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Category Name
              </label>

              <input
                type="text"
                value={criterionName}
                onChange={(e) =>
                  setCriterionName(e.target.value)
                }
                placeholder="Enter category name"
                className="w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Description
              </label>

              <textarea
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Describe this assessment category"
                className="h-28 w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* ACTIONS */}
            <div className="mt-8 flex justify-end gap-4">
              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg border px-6 py-3 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveCriterion}
                className="rounded-lg bg-green-700 px-6 py-3 text-white hover:bg-green-800"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}