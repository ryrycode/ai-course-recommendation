"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function UsersPage() {
  const router = useRouter();

  const [userList, setUserList] = useState([]);
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("SCHOOL_ADMIN");
  const [school, setSchool] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);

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

  async function loadData() {
    const [usersData, schoolsData] = await Promise.all([
      apiRequest("/users/"),
      apiRequest("/schools/"),
    ]);

    setUserList(usersData);
    setSchools(schoolsData);
  }

  useEffect(() => {
    async function initializePage() {
      try {
        const currentUser = await apiRequest("/auth/me");

        if (currentUser.role !== "SUPER_ADMIN") {
          router.replace("/admin/dashboard");
          return;
        }

        await loadData();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, []);

  function getRoleLabel(userRole) {
    if (userRole === "SUPER_ADMIN") return "Super Admin";
    if (userRole === "SCHOOL_ADMIN") return "School Admin";
    return "Guidance Counselor";
  }

  function getSchoolName(schoolId) {
    if (!schoolId) return "All Schools";

    const assignedSchool = schools.find(
      (item) => item.id === schoolId
    );

    return assignedSchool
      ? assignedSchool.name
      : "Unassigned";
  }

  function openAddModal() {
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("SCHOOL_ADMIN");
    setSchool("");
    setShowModal(true);
  }

  function openEditModal(user) {
    if (user.role === "SUPER_ADMIN") return;

    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRole(user.role);
    setSchool(user.school_id ? String(user.school_id) : "");
    setShowModal(true);
  }

  async function handleSaveUser() {
    if (!name.trim() || !email.trim()) {
      alert("Please fill in all required fields.");
      return;
    }

    if (!editingId && password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    if (!school) {
      alert("Please select an assigned school.");
      return;
    }

    const body = {
      name: name.trim(),
      email: email.trim(),
      role,
      school_id: Number(school),
    };

    try {
      if (editingId !== null) {
        await apiRequest(`/users/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        await apiRequest("/users/", {
          method: "POST",
          body: JSON.stringify({
            ...body,
            password,
          }),
        });
      }

      await loadData();

      setShowModal(false);
      setEditingId(null);
      setName("");
      setEmail("");
      setPassword("");
      setRole("SCHOOL_ADMIN");
      setSchool("");

      alert(
        editingId !== null
          ? "Staff account updated successfully."
          : "Staff account created successfully."
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function toggleUser(user) {
    if (user.role === "SUPER_ADMIN") return;

    const newStatus =
      user.status === "Active" ? "Inactive" : "Active";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "Inactive" ? "deactivate" : "activate"
      } this account?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      await loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  const filteredUsers = userList.filter((user) => {
    const search = searchTerm.toLowerCase();

    return (
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      getSchoolName(user.school_id).toLowerCase().includes(search) ||
      getRoleLabel(user.role).toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="p-8 text-gray-600">
        Loading staff accounts...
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[#293a6d]">
            Staff Accounts
          </h1>

          <p className="mt-2 text-gray-600">
            Manage administrators and guidance counselors across schools.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="rounded-lg bg-blue-900 px-6 py-3 text-white hover:bg-[#293a6d]"
        >
          + Add Staff Account
        </button>
      </div>

      {/* SEARCH */}
      <div className="mb-4 mt-8">
        <input
          type="text"
          placeholder="Search staff accounts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
        />
      </div>

      {/* STAFF TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full overflow-hidden rounded-lg bg-white">
          <thead className="bg-blue-900 text-white">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-left">School</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className="border-b text-gray-800"
              >
                <td className="p-4 font-semibold">
                  {user.name}
                </td>

                <td className="p-4">
                  {user.email}
                </td>

                <td className="p-4">
                  {getRoleLabel(user.role)}
                </td>

                <td className="p-4">
                  {getSchoolName(user.school_id)}
                </td>

                <td className="p-4 text-center">
                  <button
                    onClick={() => toggleUser(user)}
                    disabled={user.role === "SUPER_ADMIN"}
                    className={
                      user.status === "Active"
                        ? "font-semibold text-green-700"
                        : "font-semibold text-gray-500"
                    }
                  >
                    {user.status}
                  </button>
                </td>

                <td className="p-4 text-center">
                  {user.role === "SUPER_ADMIN" ? (
                    <span className="text-sm text-gray-400">
                      Protected
                    </span>
                  ) : (
                    <button
                      onClick={() => openEditModal(user)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan="6"
                  className="p-8 text-center text-gray-600"
                >
                  No staff accounts found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50 px-6">
          <div className="w-full max-w-[550px] rounded-xl bg-white p-8 text-gray-800 shadow-lg">
            <h2 className="text-2xl font-bold text-green-700">
              {editingId !== null
                ? "Edit Staff Account"
                : "Add Staff Account"}
            </h2>

            {/* NAME */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* EMAIL */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
              />
            </div>

            {/* PASSWORD - CREATE ONLY */}
            {editingId === null && (
              <div className="mt-6">
                <label className="mb-2 block font-semibold">
                  Temporary Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border bg-white p-3 text-gray-800 placeholder-gray-400"
                />
              </div>
            )}

            {/* ROLE */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Role
              </label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border bg-white p-3 text-gray-800"
              >
                <option value="SCHOOL_ADMIN">
                  School Admin
                </option>

                <option value="GUIDANCE_COUNSELOR">
                  Guidance Counselor
                </option>
              </select>
            </div>

            {/* ASSIGNED SCHOOL */}
            <div className="mt-6">
              <label className="mb-2 block font-semibold">
                Assigned School
              </label>

              <select
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                className="w-full rounded-lg border bg-white p-3 text-gray-800"
              >
                <option value="">
                  Select a school
                </option>

                {schools
                  .filter((item) => item.status === "Active")
                  .map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
              </select>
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
                onClick={handleSaveUser}
                className="rounded-lg bg-green-700 px-6 py-3 text-white hover:bg-green-800"
              >
                {editingId !== null ? "Update" : "Create Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}