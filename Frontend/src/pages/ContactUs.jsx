import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import contactImg from '../assets/images/Contact-Us.png';
import { getStoredAuthToken } from "../services/ecoswapAuthApi";
import "../ContactUs.css";

export default function ContactUs() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    feedback: "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // بيكتب عادي من غير أي alert يقاطعه
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    // أول حاجة: لازم يكون عامل login — نفس الرسالة والسلوك اللي في صفحة المنتجات
    if (!getStoredAuthToken()) {
      window.alert("Please sign in to request a swap.");
      navigate("/login");
      return;
    }

    // تأكيد إن الإيميل صح بعد ما اتأكدنا إنه عامل login
    const strictGmailRegex = /^[a-z0-9._%+-]+@gmail\.com$/;
    if (!strictGmailRegex.test(formData.email)) {
      alert("Error: Email must be all lowercase and end with @gmail.com\nExample: name@gmail.com");
      return;
    }

    setSubmitting(true);
    try {
      const token = getStoredAuthToken();

      const response = await fetch(
        "http://localhost/ecoswap-api/api/contact_us.php",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            feedback: formData.feedback,
          }),
        }
      );

      const text = await response.text();

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(text || "Server returned an unexpected response.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not send your message. Please try again.");
      }

      setIsModalOpen(true);
    } catch (err) {
      console.error(err);
      setSubmitError(err.message || "Could not send your message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-container">
      <img src={contactImg} alt="Contact-Us" className="contact-image" />

      <div className="form-wrapper">
        <h1 className="contact-title">CONTACT US</h1>

        <form onSubmit={handleSubmit} className="form-group">
          <div>
            <label className="form-label">First Name</label>
            <input
              required
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className="input-field"
              placeholder="First Name"
            />
          </div>

          <div>
            <label className="form-label">Last Name</label>
            <input
              required
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className="input-field"
              placeholder="Last Name"
            />
          </div>

          <div>
            <label className="form-label">Email</label>
            <input
              required
              type="text"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input-field"
              placeholder="Email"
            />
          </div>

          <div>
            <label className="form-label">Feedback</label>
            <textarea
              required
              name="feedback"
              value={formData.feedback}
              onChange={handleChange}
              className="textarea-field"
              placeholder="Write your feedback here..."
            ></textarea>
          </div>

          {submitError && (
            <p className="form-error" role="alert" style={{ color: "#dc2626" }}>
              {submitError}
            </p>
          )}

          <button type="submit" className="submit-button" disabled={submitting}>
            {submitting ? "Sending…" : "Submit"}
          </button>
        </form>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-icon-container">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <rect width="64" height="64" rx="6" fill="#22c55e" />
                <polyline points="14,33 27,46 50,20" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
            </div>

            <h3 className="modal-title">Message Sent</h3>
            <p className="modal-text">
              Thank you for Contacting Us.<br />
              We'll get back to you as soon as possible.
            </p>

            <div className="modal-button-container">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setFormData({ firstName: "", lastName: "", email: "", feedback: "" });
                }}
                className="modal-button"
              >
                Send Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
