"use client";

import { useState } from "react";

const initialSchools = [
  {
    id: 1,
    name: "Muntinlupa National Highschool",
    code: "MNHS",
    status: "Active",
  },
  {
    id: 2,
    name: "Lyceum of Alabang",
    code: "LOA",
    status: "Active",
  },
  {
    id: 3,
    name: "Demo Integrated School",
    code: "DIS",
    status: "Active",
  },
];

export default function SchoolsPage() {
  const [schools, setSchools] = useState(initialSchools);

  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [schoolName, setSchoolName] = useState("");
  const [schoolCode, setSchoolCode] = useState("");

  function openAddModal() {
    setEditingId(null);
    setSchoolName("");
    setSchoolCode("");
    setShowModal(true);
  }

  function openEditModal(school) {
    setEditingId(school.id);
    setSchoolName(school.name);
    setSchoolCode(school.code);
    setShowModal(true);
  }

  function handleSaveSchool() {
    if (!schoolName.trim() || !schoolCode.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    if (editingId !== null) {
      setSchools((previous) =>
        previous.map((school) =>
          school.id === editingId
            ? {
                ...school,
                name: schoolName,
                code: schoolCode,
              }
            : school
        )
      );
    } else {
      const newSchool = {
        id:
          schools.length > 0
            ? Math.max(...schools.map((school) => school.id)) + 1
            : 1,
        name: schoolName,
        code: schoolCode,
        status: "Active",
      };

      setSchools((previous) => [...previous, newSchool]);
    }

    setSchoolName("");
    setSchoolCode("");
    setEditingId(null);
    setShowModal(false);
  }

  function handleDeleteSchool(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this school?"
    );

    if (!confirmed) return;

    setSchools((previous) =>
      previous.filter((school) => school.id !== id)
    );
  }

  const filteredSchools = schools.filter((school) => {
    const search = searchTerm.toLowerCase();

    return (
      school.name.toLowerCase().includes(search) ||
      school.code.toLowerCase().includes(search)
    );
  });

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

        <button
          type="button"
          onClick={openAddModal}
          className="rounded-lg bg-blue-900 px-6 py-3 text-sm font-bold text-white hover:bg-[#293a6d]"
        >
          + Add School
        </button>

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
                    {school.code}
                  </td>

                  <td className="p-4">

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      {school.status}
                    </span>

                  </td>

                  <td className="space-x-4 p-4 text-center">

                    <button
                      type="button"
                      onClick={() => openEditModal(school)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSchool(school.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>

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
      {showModal && (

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