"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function QuestionsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const [formData, setFormData] = useState({
    category_id: "",
    question: "",
  });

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

  async function loadQuestions() {
    const data = await apiRequest("/assessment/questions");
    setQuestions(data);
  }

  async function loadCategories() {
    const data = await apiRequest("/assessment/categories");
    setCategories(data);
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

        if (currentUser.role !== "SUPER_ADMIN") {
          router.replace("/admin/dashboard");
          return;
        }

        setUser(currentUser);

        const [questionData, categoryData] = await Promise.all([
          apiRequest("/assessment/questions"),
          apiRequest("/assessment/categories"),
        ]);

        setQuestions(questionData);
        setCategories(categoryData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializePage();
  }, [router]);

  const filteredQuestions = questions.filter((question) => {
    const matchesSearch = question.question
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All Categories" ||
      String(question.category_id) === category;

    return matchesSearch && matchesCategory;
  });

  function openAddForm() {
    setEditingQuestion(null);

    setFormData({
      category_id: categories.length
        ? String(categories[0].id)
        : "",
      question: "",
    });

    setShowForm(true);
  }

  function openEditForm(question) {
    setEditingQuestion(question);

    setFormData({
      category_id: String(question.category_id),
      question: question.question,
    });

    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.question.trim() || !formData.category_id) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const payload = {
        category_id: Number(formData.category_id),
        question: formData.question.trim(),
      };

      if (editingQuestion) {
        payload.status = editingQuestion.status || "Active";
      }

      const endpoint = editingQuestion
        ? `/assessment/questions/${editingQuestion.id}`
        : "/assessment/questions";

      await apiRequest(endpoint, {
        method: editingQuestion ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      await loadQuestions();

      setShowForm(false);
      setEditingQuestion(null);
      setError("");
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this question?"
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/assessment/questions/${id}`, {
        method: "DELETE",
      });

      await loadQuestions();
      setError("");
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading || !user) {
    return (
      <p className="text-gray-600">
        Loading assessment questions...
      </p>
    );
  }

  return (
    <div>
      {/* HEADER */}
      <div>
        <h1 className="text-4xl font-bold text-[#293a6d]">
          Assessment Questions
        </h1>

        <p className="mt-2 text-gray-600">
          Manage the questions used in the student assessment.
        </p>
      </div>

      {error && (
        <p className="mt-4 text-red-600">
          {error}
        </p>
      )}

      {/* SEARCH / FILTER / ADD */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between text-[#293a6d] placeholder:text-gray-400">
        <div className="flex flex-1 gap-4">
          <input
            type="text"
            placeholder="Search questions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full max-w-md rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#293a6d]"
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#293a6d]"
          >
            <option value="All Categories">
              All Categories
            </option>

            {categories.map((item) => (
              <option key={item.id} value={String(item.id)}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          disabled={categories.length === 0}
          className="rounded-lg bg-[#293a6d] px-6 py-3 text-sm font-bold text-white hover:bg-[#1f2d59] disabled:opacity-50"
        >
          + Add Question
        </button>
      </div>

      {/* QUESTION COUNT */}
      <div className="mt-6">
        <p className="text-sm text-gray-500">
          Showing {filteredQuestions.length} of {questions.length} questions
        </p>
      </div>

      {/* QUESTIONS TABLE */}
      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold text-[#293a6d]">
                  #
                </th>

                <th className="px-6 py-4 text-left text-sm font-bold text-[#293a6d]">
                  Category
                </th>

                <th className="px-6 py-4 text-left text-sm font-bold text-[#293a6d]">
                  Question
                </th>

                <th className="px-6 py-4 text-right text-sm font-bold text-[#293a6d]">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((question) => (
                  <tr
                    key={question.id}
                    className="border-t border-gray-100"
                  >
                    <td className="px-6 py-5 text-sm font-semibold text-gray-700">
                      {question.id}
                    </td>

                    <td className="px-6 py-5">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#293a6d]">
                        {question.category}
                      </span>
                    </td>

                    <td className="max-w-xl px-6 py-5 text-sm text-gray-700">
                      {question.question}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(question)}
                          className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(question.id)}
                          className="rounded-lg border border-red-200 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-12 text-center text-sm text-gray-500"
                  >
                    No questions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center text-[#293a6d] [&>option]:text-[#293a6d] bg-black/40 px-6">
          <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="text-2xl font-bold text-[#293a6d]">
              {editingQuestion ? "Edit Question" : "Add Question"}
            </h2>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>

                <select
                  value={formData.category_id}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      category_id: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#293a6d]"
                >
                  {categories.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* QUESTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Question
                </label>

                <textarea
                  value={formData.question}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      question: event.target.value,
                    })
                  }
                  placeholder="Enter the assessment question..."
                  rows={5}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#293a6d]"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingQuestion(null);
                  }}
                  className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#293a6d] px-6 py-3 text-sm font-bold text-white hover:bg-[#1f2d59]"
                >
                  {editingQuestion ? "Save Changes" : "Add Question"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}