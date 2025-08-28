import React, { useState } from "react";
import { Link } from "react-router-dom";
import PageLogo from "../../assets/images/png/page-logo.png";
import { useDispatch, useSelector } from "react-redux";
import { magicLogin } from "../../store/auth/actions";
import Loader from "../common/Loader/Loader";
import { showNotification } from "../../service/Notification/notificationToast";

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.user);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleMockLogin = (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      showNotification.error("Please enter a valid email address");
      return;
    }
    dispatch(magicLogin({ email }));
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-white dark:bg-black p-6">
      <div className="w-full max-w-md bg-white dark:bg-black p-8">
        <form onSubmit={handleMockLogin} className="w-full">
          <div className="flex flex-col items-center mb-6">
            <img src={PageLogo} alt="Logo" className="w-14 mb-4" />
            <h2 className="text-4xl leading-[150%] font-bold uppercase text-gray-900 dark:text-white mb-2">
              Sign in to CHAT
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Use your work email to continue
            </p>
          </div>

          <div className="mb-4">
            <label
              htmlFor="email"
              className="block text-sm font-medium mb-1 text-gray-800 dark:text-gray-200"
            >
              Email address
            </label>
            <input
              type="email"
              id="email"
              placeholder="name@work-email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-black text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 cursor-pointer mt-2 rounded-md text-sm font-semibold transition-all duration-300 ${
              loading
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-black text-white hover:bg-white hover:text-black border border-black dark:hover:bg-white dark:hover:text-black"
            }`}
          >
            {loading ? <Loader /> : "Sign In with Email"}
          </button>

          <p className="text-xs text-center text-gray-600 dark:text-gray-400 mt-4">
            We’ll email you a magic code for a password-free sign in.{" "}
            <Link
              to="/"
              className="font-medium underline text-black dark:text-white"
            >
              Or sign in manually
            </Link>
          </p>
        </form>
      </div>

      <div className="flex absolute bottom-4 justify-center items-center gap-6 mt-6 text-sm text-gray-600 dark:text-gray-400">
        <Link to="/home" className="hover:underline">
          Privacy & Terms
        </Link>
        <span className="text-gray-400">|</span>
        <Link to="/home" className="hover:underline">
          Contact Us
        </Link>
      </div>
    </div>
  );
};

export default LoginForm;
