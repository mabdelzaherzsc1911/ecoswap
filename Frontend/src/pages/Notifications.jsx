import React, { useCallback, useEffect, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { isLoggedIn } from "../services/ecoswapAuthApi";

import {

  clearDismissedSwapNotifications,

  dismissSwapNotification,

  getAllNotifications,

} from "../services/api";

import { NOTIFICATIONS_UPDATED } from "../utils/notificationsStore";



export default function Notifications() {

  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");



  const loadNotifications = useCallback(async () => {

    if (!isLoggedIn()) {

      setNotifications([]);

      setError("Please sign in to view notifications.");

      setLoading(false);

      return;

    }

    setLoading(true);

    setError("");

    try {

      const rows = await getAllNotifications();
      const user = JSON.parse(localStorage.getItem("ecoswap_user"));

const form = new FormData();

form.append("user_id", user.id);

await fetch(
    "http://localhost/ecoswap-api/api/mark_notifications_read.php",
    {
        method: "POST",
        body: form
    }
);

      setNotifications(rows);

    } catch (e) {

      setNotifications([]);

      setError(e?.message || "Could not load notifications.");

    } finally {

      setLoading(false);

    }

  }, []);



  useEffect(() => {

    loadNotifications();
    

    const onUpdate = () => {

      loadNotifications();
      

    };

    window.addEventListener(NOTIFICATIONS_UPDATED, onUpdate);

    return () => window.removeEventListener(NOTIFICATIONS_UPDATED, onUpdate);

  }, [loadNotifications]);



  const handleDelete = (id) => {

    dismissSwapNotification(id);

    setNotifications((prev) => prev.filter((n) => n.id !== id));

  };



  const handleDeleteAll = () => {

    clearDismissedSwapNotifications();

    notifications.forEach((n) => dismissSwapNotification(n.id));

    setNotifications([]);

  };



  const handleOpen = (n) => {

    if (n.type === "chat" && n.link) {

      navigate(n.link);

      return;

    }

    if (n.type === "swap-incoming") {

      navigate("/requests");

      return;

    }

    navigate(n.link || "/notifications");

  };



  return (

    <div className="max-w-4xl mx-auto p-6">

      <h2 className="text-2xl font-bold mb-6 flex justify-between items-center">

        Notifications

        {notifications.length > 0 && (

          <button

            type="button"

            onClick={handleDeleteAll}

            className="bg-red-500 text-white px-3 py-1 rounded-lg text-sm hover:opacity-90 transition"

          >

            Dismiss all

          </button>

        )}

      </h2>



      {loading && <p className="text-gray-500">Loading notifications…</p>}



      {error && (

        <p className="text-red-600 mb-4" role="alert">

          {error}{" "}

          {!isLoggedIn() ? (

            <Link to="/login" className="underline">

              Sign in

            </Link>

          ) : null}

        </p>

      )}



      {!loading && !error && notifications.length === 0 && (

        <p className="text-gray-500">No new notifications.</p>

      )}



      <div className="space-y-4">

        {notifications.map((n) => (

          <div

            key={n.id}

            className="bg-white p-4 rounded-xl shadow flex flex-wrap justify-between items-center gap-4"

          >

            <button

              type="button"

              className="flex-1 min-w-0 text-left"

              onClick={() => handleOpen(n)}

            >

              <p className="font-semibold">{n.title}</p>

              <p className="text-gray-500 text-sm">{n.message}</p>

              <p className="text-gray-400 text-xs">

                {n.date ? new Date(n.date).toLocaleString() : ""}

              </p>

              <span className="mt-2 inline-block text-sm font-semibold text-[#467c6d]">

                {n.type === "chat" ? "Open chat →" : "View request →"}

              </span>

            </button>

            <button

              type="button"

              onClick={() => handleDelete(n.id)}

              className="bg-red-500 text-white px-3 py-1 rounded-lg hover:opacity-90 transition shrink-0"

            >

              Dismiss

            </button>

          </div>

        ))}

      </div>

    </div>

  );

}

