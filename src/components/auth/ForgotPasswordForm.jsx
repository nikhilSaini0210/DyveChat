import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import PageLogo from "../../assets/images/png/page-logo.png";
import MailImg from "../../assets/images/png/mail.png";
import OutLookImg from "../../assets/images/png/outlook.png";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { magicLoginVerify } from "../../store/auth/actions";
import SlackDarkIcon from "../../assets/images/svg/slack-icon.svg";
import CheckingLoader from "../common/Loader/CheckingLoader";
import { showNotification } from "../../service/Notification/notificationToast";

const ForgotPasswordForm = () => {
  const location = useLocation();
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [focusedInput, setFocusedInput] = useState(null);
  const dispatch = useDispatch();
  const { email } = location?.state || null;
  const { loading } = useSelector((state) => state.user);

  // ALL INPUT FIELDS
  const input1 = useRef();
  const input2 = useRef();
  const input3 = useRef();
  const input4 = useRef();
  const input5 = useRef();
  const input6 = useRef();

  // FOR VALUE CHANGE IN INPUT FIELDS
  const handleChange = (e, index, nextBox) => {
    const value = e.target.value;

    if (/^[0-9]$/.test(value)) {
      // Allow only numeric input
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (nextBox) {
        nextBox.current.focus();
      }
    }
  };

  // BUTTON FOR GO BACK WITH BACKSPACE BTN
  const handleBack = (e, index, prevRef) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);

      if (!e.target.value && prevRef) {
        prevRef.current.focus();
      }
    }
  };

  // Handle OTP submission (check if all fields are filled and navigate)
  const handleSubmit = (e) => {
    e.preventDefault();

    if (otp.join("").length === 6) {
      const sOtp = otp.join("");
      const credentials = {
        email: email,
        otp: sOtp,
      };
      dispatch(magicLoginVerify(credentials));
    } else {
      showNotification.error("Please fill all OTP fields.");
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    if (/^\d{6}$/.test(pastedData)) {
      const newOtp = pastedData.split("");
      setOtp(newOtp);
      input6.current.focus();
    } else {
      showNotification.error("Please paste a valid 6-digit OTP.");
    }
  };

  useEffect(() => {
    if (otp.join("").length === 6) {
      const sOtp = otp.join("");
      const credentials = {
        email: email,
        otp: sOtp,
      };
      dispatch(magicLoginVerify(credentials));
    }
  }, [dispatch, email, otp]);

  const inputRefs = [input1, input2, input3, input4, input5, input6];

  return (
    <>
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          
          {/* Main Content */}
          <div className="space-y-8">
            
            {/* Header Section */}
            <div className="text-center space-y-4">
              {/* Logo - keeping your original but with enhanced styling */}
              <div className="inline-flex items-center justify-center">
                <img
                  className="w-14 h-14 object-contain"
                  width={56}
                  height={56}
                  src={PageLogo}
                  alt="logo"
                />
              </div>
              
              <div className="space-y-3">
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white leading-tight">
                  Check your email for a code
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm max-w-sm mx-auto leading-relaxed">
                  We've sent a 6-character code to{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">{email}</span>. 
                  The code expires shortly, so please enter it soon.
                </p>
              </div>
            </div>

            {/* OTP Form */}
            <form className="space-y-6" onSubmit={handleSubmit}>
              
              {/* OTP Input Fields */}
              <div className="flex items-center justify-center gap-3">
                <div className="flex gap-1">
                  {inputRefs.slice(0, 3).map((ref, index) => (
                    <input
                      key={index}
                      ref={ref}
                      value={otp[index]}
                      onChange={(e) => handleChange(e, index, inputRefs[index + 1])}
                      onKeyDown={(e) => handleBack(e, index, index > 0 ? inputRefs[index - 1] : null)}
                      onPaste={handlePaste}
                      onFocus={() => setFocusedInput(index)}
                      onBlur={() => setFocusedInput(null)}
                      maxLength={1}
                      className={`w-12 h-12 md:w-14 md:h-14 text-center text-xl md:text-2xl font-medium border rounded-lg transition-all duration-150 outline-none ${
                        focusedInput === index
                          ? 'border-gray-900 dark:border-white shadow-sm'
                          : otp[index]
                          ? 'border-gray-400 dark:border-gray-500 bg-gray-50 dark:bg-gray-800'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      } bg-white dark:bg-gray-900 text-gray-900 dark:text-white uppercase`}
                    />
                  ))}
                </div>
                
                <div className="w-3 h-px bg-gray-300 dark:bg-gray-600"></div>
                
                <div className="flex gap-1">
                  {inputRefs.slice(3, 6).map((ref, index) => (
                    <input
                      key={index + 3}
                      ref={ref}
                      value={otp[index + 3]}
                      onChange={(e) => handleChange(e, index + 3, index < 2 ? inputRefs[index + 4] : null)}
                      onKeyDown={(e) => handleBack(e, index + 3, inputRefs[index + 2])}
                      onPaste={handlePaste}
                      onFocus={() => setFocusedInput(index + 3)}
                      onBlur={() => setFocusedInput(null)}
                      maxLength={1}
                      className={`w-12 h-12 md:w-14 md:h-14 text-center text-xl md:text-2xl font-medium border rounded-lg transition-all duration-150 outline-none ${
                        focusedInput === index + 3
                          ? 'border-gray-900 dark:border-white shadow-sm'
                          : otp[index + 3]
                          ? 'border-gray-400 dark:border-gray-500 bg-gray-50 dark:bg-gray-800'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      } bg-white dark:bg-gray-900 text-gray-900 dark:text-white uppercase`}
                    />
                  ))}
                </div>
              </div>

              {/* Loading State - Using your original CheckingLoader */}
              {loading && (
                <div className="flex items-center justify-center py-4">
                  <CheckingLoader />
                </div>
              )}

              {/* Email Apps Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-6">
                  <a
                    href="https://mail.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-all duration-150"
                  >
                    <svg className="w-4 h-4" viewBox="52 42 88 66">
                      <path fill="#4285f4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>
                      <path fill="#34a853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>
                      <path fill="#fbbc04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>
                      <path fill="#ea4335" d="M72 74V48l24 18 24-18v26L96 92"/>
                      <path fill="#c5221f" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/>
                    </svg>
                    <span>Open Gmail</span>
                  </a>
                  
                  <a 
                    href="ms-outlook://" 
                    className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md transition-all duration-150"
                  >
                    <img src={OutLookImg} width={16} height={16} alt="Outlook icon" />
                    <span>Open Outlook</span>
                  </a>
                </div>
              </div>

              {/* Action Links - Preserving your original routing */}
              <div className="text-center space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Can't find your code?{" "}
                  <Link 
                    to="/home" 
                    className="text-gray-900 dark:text-white hover:underline font-medium"
                  >
                    Request a new code
                  </Link>
                </p>
                
                <div>
                  <Link 
                    to="/login" 
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:underline"
                  >
                    Sign in a different way
                  </Link>
                </div>
              </div>
            </form>
          </div>

          {/* Footer - Preserving your original links */}
          <div className="flex items-center justify-center gap-6 mt-16 text-sm">
            <Link 
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:underline" 
              to="/home"
            >
              Privacy & Terms
            </Link>
            <Link 
              className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:underline" 
              to="/home"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default ForgotPasswordForm;