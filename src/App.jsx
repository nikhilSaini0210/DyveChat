// App.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  useSearchParams,
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import LoginForm from "./components/auth/LoginForm";
import RegisterForm from "./components/auth/RegisterForm";
import ForgotPasswordForm from "./components/auth/ForgotPasswordForm";
import Home from "./components/company-data/Home";
import Notification from "./components/company-data/Activity";
import DirectMessage from "./components/company-data/DirectMessage";
import { useDispatch, useSelector } from "react-redux";
import Threads from "./components/company-data/Threads";
import Huddles from "./components/company-data/Huddles";
import DraftAndSent from "./components/company-data/DraftAndSent";
import ChannelPage from "./components/company-data/ChannelPage";
import { COOKIES_KEYS } from "./service/config";
import Cookies from "js-cookie";
import { getProfile } from "./store/profile/actions";
import FullPageLoader from "./components/common/Loader/FullPageLoader";
import GetStarted from "./components/auth/GetStarted";
import CreateWorkspace from "./components/auth/CreateWorkspace";
import WorkSpaceYourName from "./components/auth/WorkspaceYourName";
import WorkSpaceVerifyEmail from "./components/auth/WorkSpaceVerifyEmail";
import InviteModals from "./components/modals/InviteModals";
import { navigateTo, navigationRef } from "./utilis/navigationRef";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { logout } from "./store/auth/authSlice";
import AcceptInvitation from "./components/auth/AcceptInvitation";
import BrowseChannels from "./components/common/BrowseChannels";
import DirectMessages from "./components/company-data/DirectMessages";
import {
  getLocalStorageItem,
  setLocalStorageItem,
} from "./utilis/localStorage";
import { user } from "./store/auth/slice";
import { useSocketManager } from "./service/Sockets/useSocketManager";
import NewMessage from "./components/company-data/NewMessage";
import WorkspaceAdminPanel from "./components/admin/WorkspaceAdminPanel";
import HuddleModal from "./components/modals/HuddleModal";
import { useNotificationSocketManager } from "./service/Notification/useNotificationSocketManager";
import NotificationPermission from "./service/Notification/NotificationPermission";
import { useHuddleSocketManager } from "./service/Huddle/useHuddleSocketManager";
import InternetDetector from "./components/common/InternetDetector ";
const App = () => {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      return savedTheme || "dark";
    } catch (error) {
      console.warn("localStorage is not available:", error);
      return "dark";
    }
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showPermissionRequest, setShowPermissionRequest] = useState(() => {
    if (!("Notification" in window)) {
      return false;
    }
    const hasAsked = localStorage.getItem("hasAskedNotificationPermission");
    const currentPermission = Notification.permission || "default";
    return (
      (!hasAsked && currentPermission === "default") ||
      (currentPermission === "denied" && !hasAsked)
    );
  });
  const dropdownRef = useRef();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { userInfo } = useSelector(user);

  // Use the socket manager hook
  useSocketManager(userInfo);
  useNotificationSocketManager(userInfo);
  useHuddleSocketManager(userInfo);

  const tokenCheck = useCallback(async () => {
    setLoading(true);
    const accessToken = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);

    console.log("accessToken", accessToken);

    if (accessToken) {
      const acceptInvite = await getLocalStorageItem(
        COOKIES_KEYS.ACCEPT_INVITE
      );
      if (acceptInvite) {
        navigateTo(`/accept-invite`);
        setLoading(false);
        return;
      }

      try {
        const data = { token: accessToken };
        dispatch(getProfile(data));
      } catch (error) {
        console.log("Failed to fetch profile:", error);
        dispatch(logout());
      }
    } else {
      const acceptInvite = await getLocalStorageItem(
        COOKIES_KEYS.ACCEPT_INVITE
      );
      if (location?.pathname.includes("accept-invite") && !acceptInvite) {
        await setLocalStorageItem(
          COOKIES_KEYS.EMAIL_INVITED,
          COOKIES_KEYS.EMAIL_INVITED_VALUE
        );
      }
      if (
        location?.pathname.includes("accept-public-invite") &&
        !acceptInvite
      ) {
        const token = searchParams.get("token");
        const redircet = {
          from: location.pathname,
          token,
        };
        await setLocalStorageItem(COOKIES_KEYS.ACCEPT_INVITE, redircet);
      }
      dispatch(logout());
    }
    setLoading(false);
  }, [dispatch, location?.pathname, searchParams]);

  useEffect(() => {
    try {
      document.documentElement.classList.toggle("dark", theme === "dark");
      localStorage.setItem("theme", theme);
    } catch (error) {
      console.warn("Failed to save theme to localStorage:", error);
    }
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    tokenCheck();
  }, [dispatch]);

  useEffect(() => {
    navigationRef.current = (path, options) => {
      navigate(path, options);
    };
  }, [navigate]);

  useEffect(() => {
    // Check notification support and permission status on mount
    const checkNotificationStatus = () => {
      if (!("Notification" in window)) return;

      const permission = Notification.permission;
      console.log("Permission Status:", permission);

      // Clear localStorage if permissions are manually revoked
      if (permission === "denied") {
        localStorage.removeItem("hasAskedNotificationPermission");
        setShowPermissionRequest(true);
      }
    };

    checkNotificationStatus();

    // Watch for permission changes if browser supports it
    if ("permissions" in navigator) {
      navigator.permissions
        .query({ name: "notifications" })
        .then((permissionStatus) => {
          permissionStatus.onchange = checkNotificationStatus;
        });
    }
  }, []);

  if (loading) {
    return <FullPageLoader />;
  }

  return (
    <div className="bg-white text-black dark:bg-[#1F2225] dark:text-white min-h-screen">
      {showPermissionRequest && "Notification" in window && (
        <div className="fixed inset-0 flex items-center justify-center bg-opacity-50 z-50">
          <NotificationPermission
            onCancel={() => {
              setShowPermissionRequest(false);
              localStorage.setItem("hasAskedNotificationPermission", "true");
            }}
          />
        </div>
      )}
      {/* <InternetDetector /> */}
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/verify-otp" element={<ForgotPasswordForm />} />
        {/* <Route path="/admin" element={<WorkspaceAdminPanel />} /> */}

        <Route
          path="/get-started"
          element={
            <ProtectedRoute>
              <GetStarted />
            </ProtectedRoute>
          }
        />

        <Route
          path="/accept-invite"
          element={
            <ProtectedRoute>
              <AcceptInvitation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-workspace"
          element={
            <ProtectedRoute>
              <CreateWorkspace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/workspace-your-name"
          element={
            <ProtectedRoute>
              <WorkSpaceYourName />
            </ProtectedRoute>
          }
        />

        <Route
          path="/workspace-space-verify-email"
          element={
            <ProtectedRoute>
              <WorkSpaceVerifyEmail />
            </ProtectedRoute>
          }
        />

        <Route path="/invite-modal" element={<InviteModals />} />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Home />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Home />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/direct-message"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <DirectMessage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/threads"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Threads />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/huddle"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <HuddleModal />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/activity"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Notification />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/threads"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Threads />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/huddles"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <Huddles />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/draft-and-sent"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <DraftAndSent />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/browse-channels"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <BrowseChannels />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/channel/:channelId"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <ChannelPage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/dm/:dmId"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <DirectMessages />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/home/new-messages/"
          element={
            <ProtectedRoute>
              <AppLayout toggleTheme={toggleTheme} theme={theme}>
                <NewMessage />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

export default App;
