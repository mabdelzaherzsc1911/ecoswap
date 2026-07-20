import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function VerifyEmail() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // هنا هيكون استدعاء الـ API للتحقق من الكود
    // لو الكود صحيح:
    navigate("/reset-password");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f5f5] px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-lg p-8">
        <h2 className="text-3xl font-bold text-center text-gray-800">
          Verify Email
        </h2>

        <div className="w-28 h-28 mx-auto mt-6 rounded-full bg-[#eef7f4] flex items-center justify-center">
          <span className="text-5xl">📧</span>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6 mb-6">
          Enter the verification code sent to your email.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-500 mb-2">
              Verification Code
            </label>

            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter 6-digit code"
              maxLength={6}
              required
              className="w-full border-b-2 border-gray-300 focus:border-[#4f8f7a] focus:outline-none py-2 text-center text-lg tracking-[8px]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#4f8f7a] text-white py-3 rounded-xl font-semibold hover:bg-[#3f7f67] transition"
          >
            Confirm
          </button>
        </form>
      </div>
    </div>
  );
}