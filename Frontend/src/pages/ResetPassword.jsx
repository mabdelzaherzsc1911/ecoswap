import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/ecoswapAuthApi";

export default function ResetPassword() {

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      alert("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    if (!token) {
      alert("Invalid reset link.");
      return;
    }

    try {

      setLoading(true);

      const res = await resetPassword(token, password);

      if (res.success) {
        alert("Password changed successfully.");
        navigate("/login");
      } else {
        alert(res.message);
      }

    } catch (err) {

      alert(err.message || "Something went wrong.");

    } finally {

      setLoading(false);

    }

  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">

      <div className="bg-white rounded-3xl shadow-lg p-8 w-full max-w-sm">

        <h2 className="text-3xl font-bold text-center">
          Reset Password
        </h2>

        <p className="text-gray-500 text-center mt-4 mb-6">
          Enter your new password.
        </p>

        <form onSubmit={handleSubmit}>

          <input
            type="password"
            placeholder="New Password"
            className="w-full border-b-2 p-3 mb-5"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
          />

          <input
            type="password"
            placeholder="Confirm Password"
            className="w-full border-b-2 p-3 mb-6"
            value={confirmPassword}
            onChange={(e)=>setConfirmPassword(e.target.value)}
          />

          <button
            disabled={loading}
            className="w-full bg-[#4f8f7a] text-white p-3 rounded-xl"
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>

        </form>

      </div>

    </div>
  );
}