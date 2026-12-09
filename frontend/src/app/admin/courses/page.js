"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function CoursesPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [courseName, setCourseName] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [courseList, setCourseList] = useState([]);

  // Course weights
  const [showWeightsModal, setShowWeightsModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [weights, setWeights] = useState([]);
  const [weightsLoading, setWeightsLoading] = useState(false);
  const [savingWeights, setSavingWeights] = useState(false);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  async function apiRequest(endpoint, options = {}) {
    const token = sessionStorage.getItem("thinkerAdminToken");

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

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.detail || "Something went wrong. Please try again."
      );
    }

    return data;
  }

  async function loadCourses() {
    const data = await apiRequest("/courses/");
    setCourseList(data);
  }

  useEffect(() => {
    async function initializePage() {
      const token = sessionStorage.getItem("thinkerAdminToken");

      if (!token) {
        router.replace("/admin/login");
        return;
      }

      try {
        const currentUser = await apiRequest("/auth/me");

        if (
          currentUser.role !== "SUPER_ADMIN" &&
          currentUser.role !== "SCHOOL_ADMIN"
        ) {
          router.replace("/admin/dashboard");
          return;
        }

        setUser(currentUser);
        await loadCourses();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, [router]);

  function openAddModal() {
    setEditingId(null);
    setCourseName("");
    setCourseDescription("");
    setShowModal(true);
  }

  function openEditModal(course) {
    setEditingId(course.id);
    setCourseName(course.name);
    setCourseDescription(course.description || "");
    setShowModal(true);
  }

  async function handleSaveCourse() {
    if (!courseName.trim() || !courseDescription.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const endpoint =
        editingId !== null ? `/courses/${editingId}` : "/courses/";

      await apiRequest(endpoint, {
        method: editingId !== null ? "PUT" : "POST",
        body: JSON.stringify({
          name: courseName.trim(),
          description: courseDescription.trim(),
        }),
      });

      await loadCourses();

      setCourseName("");
      setCourseDescription("");
      setEditingId(null);
      setShowModal(false);
      setError("");
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteCourse(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this course?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/courses/${id}`, {
        method: "DELETE",
      });

      await loadCourses();
      setError("");
    } catch (err) {
      alert(err.message);
    }
  }

  // Open the weight editor and retrieve saved weights
  async function openWeightsModal(course) {
    setSelectedCourse(course);
    setWeights([]);
    setShowWeightsModal(true);
    setWeightsLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        `/courses/${course.id}/criteria`
      );

      setWeights(
        data.map((item) => ({
          criterion_id: item.criterion_id,
          criterion_name: item.criterion_name,
          weight: item.weight,
        }))
      );

      if (data.length !== 6) {
        setError(
          "This course does not have all six assessment categories configured. Please check its criteria in the database."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setWeightsLoading(false);
    }
  }

  function handleWeightChange(criterionId, value) {
    setWeights((currentWeights) =>
      currentWeights.map((item) =>
        item.criterion_id === criterionId
          ? {
              ...item,
              weight: value,
            }
          : item
      )
    );
  }

  const totalWeight = weights.reduce(
    (total, item) => total + Number(item.weight || 0),
    0
  );

  const hasEmptyWeight = weights.some(
    (item) =>
      item.weight === "" ||
      item.weight === null ||
      item.weight === undefined
  );

  async function handleSaveWeights() {
    if (weights.length !== 6) {
      alert("Each course must have exactly six assessment categories.");
      return;
    }

    if (hasEmptyWeight) {
      alert("Please fill in all six weight values.");
      return;
    }

    const invalidWeight = weights.some(
      (item) =>
        !Number.isInteger(Number(item.weight)) ||
        Number(item.weight) < 0 ||
        Number(item.weight) > 100
    );

    if (invalidWeight) {
      alert("Each weight must be a whole number from 0 to 100.");
      return;
    }

    if (totalWeight !== 100) {
      alert(`The total must equal 100%. Current total: ${totalWeight}%.`);
      return;
    }

    try {
      setSavingWeights(true);

      await apiRequest(
        `/courses/${selectedCourse.id}/criteria`,
        {
          method: "PUT",
          body: JSON.stringify({
            weights: weights.map((item) => ({
              criterion_id: item.criterion_id,
              weight: Number(item.weight),
            })),
          }),
        }
      );

      alert("Course weights updated successfully!");
      setShowWeightsModal(false);
      setSelectedCourse(null);
      setWeights([]);
      setError("");
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingWeights(false);
    }
  }

  const filteredCourses = courseList.filter((course) => {
    const search = searchTerm.toLowerCase();

    return (
      course.name.toLowerCase().includes(search) ||
      (course.description || "").toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <p className="text-gray-600">
        Loading course management...
      </p>
    );
  }

  if (!user) return null;

  return (
    <>
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-bold text-[#293a6d]">
          Course Management
        </h1>

        {isSuperAdmin && (
          <button
            onClick={openAddModal}
            className="bg-blue-900 hover:bg-[#293a6d] text-white px-6 py-3 rounded-lg"
          >
            + Add Course
          </button>
        )}
      </div>

      {!isSuperAdmin && (
        <p className="text-gray-600 mt-3">
          Viewing courses offered by your assigned school.
        </p>
      )}

      {error && (
        <p className="text-red-600 mt-4">
          {error}
        </p>
      )}

      {/* Search */}
      <div className="mt-8 mb-4">
        <input
          type="text"
          placeholder="Search courses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border rounded-lg p-3 text-gray-800 bg-white placeholder-gray-400"
        />
      </div>

      {/* Course Table */}
      <div className="overflow-x-auto">
        <table className="w-full bg-white rounded-lg overflow-hidden">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="text-left p-4">Course</th>
              <th className="text-left p-4">Description</th>

              {isSuperAdmin && (
                <th className="text-center p-4">Actions</th>
              )}
            </tr>
          </thead>

          <tbody>
            {filteredCourses.map((course) => (
              <tr
                key={course.id}
                className="border-b text-gray-800"
              >
                <td className="p-4 font-semibold">
                  {course.name}
                </td>

                <td className="p-4">
                  {course.description ||
                    "No description available."}
                </td>

                {isSuperAdmin && (
                  <td className="p-4 text-center">
                    <div className="flex justify-center items-center gap-4 flex-wrap">
                      <button
                        onClick={() => openWeightsModal(course)}
                        className="text-green-700 hover:underline font-semibold"
                      >
                        Manage Weights
                      </button>

                      <button
                        onClick={() => openEditModal(course)}
                        className="text-blue-600 hover:underline"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteCourse(course.id)
                        }
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}

            {filteredCourses.length === 0 && (
              <tr>
                <td
                  colSpan={isSuperAdmin ? 3 : 2}
                  className="text-center p-8 text-gray-600"
                >
                  No courses found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Course Modal */}
      {showModal && isSuperAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-[550px] p-8 text-gray-800">
            <h2 className="text-2xl font-bold text-green-700">
              {editingId !== null ? "Edit Course" : "Add Course"}
            </h2>

            <div className="mt-6">
              <label className="block font-semibold mb-2">
                Course Name
              </label>

              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="Enter course name"
                className="w-full border rounded-lg p-3 text-gray-800 bg-white placeholder-gray-400"
              />
            </div>

            <div className="mt-6">
              <label className="block font-semibold mb-2">
                Description
              </label>

              <textarea
                value={courseDescription}
                onChange={(e) =>
                  setCourseDescription(e.target.value)
                }
                placeholder="Enter course description"
                className="w-full border rounded-lg p-3 h-32 text-gray-800 bg-white placeholder-gray-400"
              />
            </div>

            <div className="flex justify-end gap-4 mt-8">
              <button
                onClick={() => setShowModal(false)}
                className="border px-6 py-3 rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveCourse}
                className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg"
              >
                {editingId !== null ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Course Weights Modal */}
      {showWeightsModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-[650px] p-8 text-gray-800 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[#293a6d]">
                  Manage Course Weights
                </h2>

                <p className="text-gray-600 mt-2">
                  {selectedCourse.name}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowWeightsModal(false);
                  setSelectedCourse(null);
                  setWeights([]);
                }}
                className="text-gray-500 hover:text-gray-800 text-2xl"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <p className="text-sm text-gray-600 mt-5">
              Set how much each assessment category contributes to
              this course's compatibility percentage. All six
              categories must total exactly 100%.
            </p>

            {weightsLoading ? (
              <p className="text-gray-600 py-8 text-center">
                Loading course weights...
              </p>
            ) : weights.length > 0 ? (
              <>
                <div className="mt-6 space-y-4">
                  {weights.map((item) => (
                    <div
                      key={item.criterion_id}
                      className="flex items-center justify-between gap-4 border rounded-lg p-4"
                    >
                      <label className="font-medium text-gray-800 flex-1">
                        {item.criterion_name}
                      </label>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="1"
                          value={item.weight}
                          onChange={(e) =>
                            handleWeightChange(
                              item.criterion_id,
                              e.target.value
                            )
                          }
                          className="w-24 border rounded-lg p-2 text-gray-800 bg-white text-center"
                        />

                        <span className="text-gray-600">%</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 rounded-lg bg-gray-100 flex justify-between items-center">
                  <span className="font-semibold text-gray-700">
                    Total Weight
                  </span>

                  <span
                    className={`text-xl font-bold ${
                      totalWeight === 100
                        ? "text-green-700"
                        : "text-red-600"
                    }`}
                  >
                    {totalWeight}%
                  </span>
                </div>

                {weights.length !== 6 && (
                  <p className="text-red-600 text-sm mt-3">
                    This course must have exactly six assessment
                    categories before its weights can be saved.
                  </p>
                )}

                <div className="flex justify-end gap-4 mt-8">
                  <button
                    onClick={() => {
                      setShowWeightsModal(false);
                      setSelectedCourse(null);
                      setWeights([]);
                    }}
                    className="border px-6 py-3 rounded-lg hover:bg-gray-100"
                    disabled={savingWeights}
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleSaveWeights}
                    disabled={
                      savingWeights ||
                      weightsLoading ||
                      weights.length !== 6 ||
                      hasEmptyWeight ||
                      totalWeight !== 100
                    }
                    className="bg-green-700 hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg"
                  >
                    {savingWeights ? "Saving..." : "Save Weights"}
                  </button>
                </div>
              </>
            ) : (
              <p className="text-red-600 py-8 text-center">
                No course weights were found. Please check this
                course's criteria configuration.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}