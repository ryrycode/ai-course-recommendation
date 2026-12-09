"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Authenticate staff account
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Invalid email or password."
        );
      }

      if (!data.access_token) {
        throw new Error("Authentication token was not returned.");
      }

      // Retrieve authenticated user information
      const userResponse = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
      });

      const userData = await userResponse.json();

      if (!userResponse.ok) {
        throw new Error(
          userData.detail || "Unable to retrieve account information."
        );
      }

      // Store authenticated session
      sessionStorage.setItem(
        "thinkerAdminToken",
        data.access_token
      );

      sessionStorage.setItem(
        "thinkerAdminUser",
        JSON.stringify(userData)
      );

      // Redirect to admin dashboard
      router.push("/admin/dashboard");

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">

      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-10">

        <div className="text-center">

          <h1 className="text-4xl tracking-medium [font-family:'Gulfs_Display',sans-serif] [transform:scaleX(1.3)] translate-y-0 text-green-700">
            Thinker
          </h1>

          <p className="text-gray-500 mt-2">
            Staff Portal
          </p>

        </div>

        <form
          className="mt-10 space-y-6"
          onSubmit={handleLogin}
        >

          <div>

            <label className="block text-black font-semibold mb-2">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border text-gray-600 border-black rounded-lg p-3"
              required
            />

          </div>

          <div>

            <label className="block text-black font-semibold mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border text-gray-600 border-black rounded-lg p-3"
              required
            />

          </div>

          {error && (
            <p className="text-red-600 text-sm text-center">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 disabled:bg-green-400 text-white py-3 rounded-lg font-semibold"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <div className="mt-6 text-center">

          <Link
            href="/"
            className="text-green-700 hover:underline"
          >
            ← Back to Homepage
          </Link>

        </div>

      </div>

    </main>
  );
}