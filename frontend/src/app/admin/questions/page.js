"use client";

import { useState } from "react";
import questionsData from "@/data/mockAdminQuestions";

const categories = [
  "All Categories",
  "Analytical & Logical",
  "Verbal & Linguistic",
  "Quantitative & Numerical",
  "Spatial & Mechanical",
  "Interpersonal & Emotional",
  "Organizational & Detail-Oriented",
];

export default function QuestionsPage() {
  const [questions, setQuestions] = useState(questionsData);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");

  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const [formData, setFormData] = useState({
    category: "Analytical & Logical",
    question: "",
  });

  const filteredQuestions = questions.filter((question) => {
    const matchesSearch = question.question
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All Categories" ||
      question.category === category;

    return matchesSearch && matchesCategory;
  });

  function openAddForm() {
    setEditingQuestion(null);

    setFormData({
      category: "Analytical & Logical",
      question: "",
    });

    setShowForm(true);
  }

  function openEditForm(question) {
    setEditingQuestion(question);

    setFormData({
      category: question.category,
      question: question.question,
    });

    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formData.question.trim()) {
      return;
    }

    if (editingQuestion) {
      setQuestions((previous) =>
        previous.map((question) =>
          question.id === editingQuestion.id
            ? {
                ...question,
                category: formData.category,
                question: formData.question,
              }
            : question
        )
      );
    } else {
      const newQuestion = {
        id:
          questions.length > 0
            ? Math.max(...questions.map((question) => question.id)) + 1
            : 1,
        category: formData.category,
        question: formData.question,
      };

      setQuestions((previous) => [...previous, newQuestion]);
    }

    setShowForm(false);
    setEditingQuestion(null);
  }

  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) return;

    setQuestions((previous) =>
      previous.filter((question) => question.id !== id)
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

      {/* SEARCH / FILTER / ADD */}
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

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
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="rounded-lg bg-[#293a6d] px-6 py-3 text-sm font-bold text-white hover:bg-[#1f2d59]"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">

          <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl">

            <h2 className="text-2xl font-bold text-[#293a6d]">
              {editingQuestion ? "Edit Question" : "Add Question"}
            </h2>

            <form
              onSubmit={handleSubmit}
              className="mt-6 space-y-5"
            >

              {/* CATEGORY */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category
                </label>

                <select
                  value={formData.category}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      category: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#293a6d]"
                >
                  {categories
                    .filter((item) => item !== "All Categories")
                    .map((item) => (
                      <option key={item} value={item}>
                        {item}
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