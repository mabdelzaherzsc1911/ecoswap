import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/ecoswapAuthApi";
import logo from "../assets/icons/icon.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      alert("Please enter your email.");
      return;
    }

    try {
      setLoading(true);

      const res = await forgotPassword(email);

      if (res.success) {
        setMessage("Instructions sent successfully.");

        // Development only
        if (res.link) {
          window.open(res.link, "_blank");
        }

        setEmail("");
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
    <div className="bg-white min-h-screen flex items-center justify-center">

      <div className="absolute top-6 left-10">
        <Link to="/">
          <img src={logo} alt="logo" className="h-10" />
        </Link>
      </div>

      <div className="w-full max-w-md p-8">

        <h1 className="text-4xl font-bold mb-3">
          Forgot Password
        </h1>

        <p className="text-gray-500 mb-8">
          Enter your email to receive a password reset link.
        </p>

        {message && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-6">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label className="font-semibold">
            Email
          </label>

          <input
            type="email"
            className="w-full border rounded-full p-3 mt-2 mb-6"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com"
          />

          <button
            disabled={loading}
            className="w-full bg-[#4f8f7a] text-white p-3 rounded-full"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>

        </form>

        <p className="text-center mt-5">
          <Link
            to="/login"
            className="text-[#4f8f7a] font-bold"
          >
            Back to Login
          </Link>
        </p>

      </div>

    </div>
  );
}