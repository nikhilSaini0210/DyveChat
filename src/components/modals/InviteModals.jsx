import { useState } from "react";
import { X, Link, Send, Check, Info } from "lucide-react";

const InviteModals = () => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (email.trim()) setSent(true);
  };

  const handleReset = () => {
    setSent(false);
    setEmail("");
    setRole("Member");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 text-white w-full max-w-md rounded-xl shadow-lg p-6 relative">
        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-4 right-4 text-gray-400 dark:text-white hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {!sent ? (
          <>
            <h2 className="text-xl font-semibold mb-2">
              Invite people to justgetleads
            </h2>

            <p className="text-sm text-gray-400 dark:text-white mb-4">
              <span className="font-medium text-white">
                Does your team use Google?
              </span>{" "}
              Use Google directory to find your coworkers’ email addresses.
            </p>

            <input
              type="email"
              placeholder="name@justgetleads.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out rounded-md bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
            />

            <div className="flex items-center justify-center mb-4">
              <span className="text-gray-500 text-sm">OR</span>
            </div>

            <button className="w-full bg-white text-black rounded-md py-2 flex items-center justify-center gap-2 font-medium mb-4 hover:bg-gray-100">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google"
                className="w-5 h-5" />
              Continue with Google Workspace
            </button>

            <label className="block text-sm text-gray-400 dark:text-white mb-1">
              Invite as
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-gray-800 border border-grqay-700 rounded-md p-2 text-white mb-4"
            >
              <option>Member</option>
              <option>Admin</option>
            </select>

            <a
              href="#"
              className="text-sm text-blue-400 underline hover:text-blue-300 mb-4 inline-block"
            >
              Customize your invitation
            </a>

            <div className="flex items-center justify-between gap-4 mt-4">
              <button className="flex items-center gap-2 text-gray-300 hover:text-white text-sm border border-gray-600 rounded-md px-3 py-1">
                <Link className="w-4 h-4" /> Copy invite link
              </button>
              <button
                onClick={handleSend}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm"
              >
                Send
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Sent State */}
            <div className="flex justify-center mb-2">
              <div className="bg-green-600 rounded-full p-1.5">
                <Check className="w-5 h-5 text-white" />
              </div>
            </div>

            <h2 className="text-center text-lg font-semibold mb-6">Sent</h2>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-gray-400 dark:text-white" />
                <div className="text-sm">
                  <p className="text-white font-medium">{email}</p>
                  <p className="text-gray-400 dark:text-white text-xs">Expires in 31 days</p>
                </div>
              </div>

              <div className="text-sm text-gray-300 flex items-center gap-1">
                Invited as a coworker
                <Info className="w-3 h-3 text-gray-400 dark:text-white" />
              </div>
            </div>

            <div className="flex justify-between items-center text-sm">
              <a
                href="#"
                className="text-gray-400 dark:text-white hover:text-white flex items-center gap-1"
              >
                <Send className="w-4 h-4" /> See past invites
              </a>

              <div className="flex gap-2">
                <button
                  className="px-4 py-1.5 rounded-md border border-gray-500 text-white hover:bg-gray-700"
                  onClick={handleReset}
                >
                  Invite More People
                </button>
                <button
                  className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={handleReset}
                >
                  Done
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default InviteModals;
