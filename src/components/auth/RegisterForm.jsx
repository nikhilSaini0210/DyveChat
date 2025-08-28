import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { registerUser } from "../../store/auth/actions";
import { showNotification } from "../../service/Notification/notificationToast";

export default function RegisterForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 3) {
      showNotification.error("Name must be at least 3 characters long.");
      return;
    }
    if (!validateEmail(email)) {
      showNotification.error("Please enter a valid email address");
      return;
    }
    if (password.length < 10) {
      showNotification.error("Password must be at least 10 characters long");
      return;
    }
    dispatch(registerUser({ name: trimmedName, email, password }));
  };

  return (
    <form
      onSubmit={handleRegister}
      className="max-w-sm mx-auto mt-20 bg-black p-6 rounded shadow"
    >
      <h2 className="text-2xl font-bold mb-4">Register</h2>
      <div className="mb-4">
        <label className="block text-sm font-medium">Name</label>
        <input
          type="text"
          className="w-full mt-1 border rounded px-3 py-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium">Email</label>
        <input
          type="email"
          className="w-full mt-1 border rounded px-3 py-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium">Password</label>
        <input
          type="password"
          className="w-full mt-1 border rounded px-3 py-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          maxLength={10}
        />
      </div>
      <button className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600">
        Register
      </button>
    </form>
  );
}
