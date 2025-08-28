import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import SpinLoader from "../common/Loader/SpinLoader";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { updateWorkspaceProfile } from "../../store/workspaceProfile/actions";
import {
  startUpdateProfile,
  workspaceProfile,
} from "../../store/workspaceProfile/slice";
import { showNotification } from "../../service/Notification/notificationToast";

const EditProfile = ({ setEditProfile, editProfile, workspaceProfileInfo }) => {
  const [preview, setPreview] = useState(
    workspaceProfileInfo?.userDisplay?.avatar
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const fileInputRef = useRef(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const dispatch = useDispatch();
  const { success, updateLoading } = useSelector(workspaceProfile);
  // const { channels } = useSelector(myChannels);

  const handleCancel = (e) => {
    e.preventDefault();
    setEditProfile(false);
  };

  const scrollContainerRef = useRef();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
    setSelectedFile(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const initialImage =
    workspaceProfileInfo?.userDisplay?.avatar;

  const handleRemove = () => {
    setPreview(initialImage);
    setSelectedFile(null);
    fileInputRef.current.value = null;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (workspaceProfileInfo) {
      let userDisplay;

      if (name.length > 0) {
        userDisplay = {
          ...workspaceProfileInfo?.userDisplay,
          name: name,
        };
      }

      if (bio.length > 0) {
        userDisplay = {
          ...userDisplay,
          bio: bio,
        };
      }

      if (selectedFile) {
        userDisplay = {
          ...userDisplay,
          avatar: selectedFile,
        };
      }

      if (!userDisplay) {
        showNotification.error(
          "Please provide at least one field to update your profile."
        );
        return;
      }
      dispatch(startUpdateProfile());
      const updatedProfile = {
        workspaceId: workspaceProfileInfo?.workspaceId,
        updates: { userDisplay: userDisplay },
      };

      dispatch(updateWorkspaceProfile(updatedProfile));
    }
  };

  useEffect(() => {
    if (success) {
      setEditProfile(false);
    }
  }, [setEditProfile, success]);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current.scrollTop > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  const modalVariants = {
    hidden: { opacity: 0 }, // Start off-screen to the right
    visible: { opacity: 1 }, // Slide into view
    exit: { opacity: 0 }, // Slide out to the right
  };

  return (
    <AnimatePresence>
      <div
        className={`fixed top-0 left-0 h-screen w-full z-50 flex items-center justify-center transition-opacity duration-300`}
      >
        {/* OVERLAY */}
        <motion.dev
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed top-0 left-0 w-full bg-black opacity-60 h-full`}
          onClick={() => setEditProfile(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.dev
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
          ref={scrollContainerRef}
          className={`overflow-hidden h-[71vh] relative z-[52] pb-5 bg-white max-w-[700px] dark:bg-[#1A1D21] rounded-md w-full m-6 overflow-y-scroll scrollbar  scrollbar`}
        >
          <h2
            className={`text-lg lg:text-xl px-3 md:px-5 sticky top-0 sm:text-[22px] w-full z-50 leading-[150%] font-bold text-dark-900 dark:text-white dark:bg-[#1A1D21] bg-white py-5 
            ${
              isScrolled
                ? "!border-b !border-gray-300 dark:!border-gray-700"
                : ""
            }
`}
          >
            Edit your profile
          </h2>
          {/* <form className="w-full px-3 md:px-5 lg:px-7">
            <div className="flex max-sm:flex-col justify-between gap-4 lg:gap-8">
            
              <div className="w-full sm:max-w-[300px] md:max-w-[350px] lg:max-w-[420px]">
                <div className="flex flex-col gap-2 w-full">
                  <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                    Full name
                  </label>
                  <input
                    type="text"
                    name="full name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.name || "Enter name"
                    }
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <div className="text-sm sm:text-[15px] mb-2 leading-[142%] text-dark-900 dark:text-white font-bold">
                    Profile Photo
                  </div>

                  <div className="rounded-lg overflow-hidden relative">
                    <img
                      className="size-[194px] h-[180px] max-sm:rounded-md object-cover object-center"
                      src={preview}
                      alt="main profile image"
                    />
                  </div>
                  <input
                    type="text"
                    name="display name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.name ||
                      "Enter display name"
                    }
                  />
                  <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                    This could be your first name, or a nickname — however you’d
                    like people to refer to you in Slack.
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full mt-5">
                  <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                    Title
                  </label>
                  <input
                    type="text"
                    name="title name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.bio || "Enter title"
                    }
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                  <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                    Let people know what you do at justgetleads.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2 w-full mt-5">
                <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                  Name pronunciation
                </label>
                <input
                  type="text"
                  name="full name"
                  className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                  placeholder="Zoe (pronounced 'zo-ee')"
                />
                <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                  This could be a phonetic pronunciation, or an example of
                  something your name sounds like.
                </p>
              </div>
              <div className="w-full mt-6">
                <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                  Time zone
                </label>
                <select
                  className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out mt-2 outline-none px-3 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white cursor-pointer dark:bg-dark-900 h-8 md:h-11 rounded-lg border"
                  defaultValue="IST"
                >
                  <option value="IST">
                    (UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi
                  </option>
                  <option value="PST">
                    (UTC-08:00) Pacific Time (US & Canada)
                  </option>
                  <option value="EST">
                    (UTC-05:00) Eastern Time (US & Canada)
                  </option>
                  <option value="GMT">(UTC+00:00) Greenwich Mean Time</option>
                </select>
                <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs mt-1">
                  Your current time zone. Used to send summary and notification
                  emails, for times in your activity feeds, and for reminders.
                </p>
              </div>
              <div className="flex gap-4 mt-12 justify-end w-full">
                <button
                  onClick={(e) => handleCancel(e)}
                  className="border px-4 cursor-pointer hover:bg-[#EFEFEF] duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-sm dark:hover:bg-transparent"
                >
                  Cancel
                </button>
                <button
                  className="bg-[#007A5A] hover:bg-transparent hover:border border cursor-pointer hover:!border-[#007A5A] duration-300 hover:text-black text-white dark:hover:text-white dark:hover:!border-white px-6 py-2 rounded-lg font-bold text-sm"
                  onClick={(e) => handleSave(e)}
                >
                  {loading ? <SpinLoader /> : "Save Changes"}
                </button>
              </div>
            </div>
          </form> */}
          <form className="w-full px-3 md:px-5">
            <div className="flex max-sm:flex-col justify-between gap-4 lg:gap-8">
              {/* ALL INPUTS */}
              <div className="w-full sm:max-w-[300px] md:max-w-[350px] lg:max-w-[420px]">
                <div className="flex flex-col gap-2 w-full">
                  <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                    Full name
                  </label>
                  <input
                    type="text"
                    name="full name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-white leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.name || "Enter name"
                    }
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2 w-full mt-5">
                  <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                    Display name
                  </label>
                  <input
                    type="text"
                    name="display name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.name ||
                      "Enter display name"
                    }
                  />
                  <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                    This could be your first name, or a nickname — however you’d
                    like people to refer to you in Slack.
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full mt-5">
                  <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                    Bio
                  </label>
                  <input
                    type="text"
                    name="title name"
                    className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                    placeholder={
                      workspaceProfileInfo?.userDisplay?.bio || "Enter bio"
                    }
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                  <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                    Let people know what you do at justgetleads.
                  </p>
                </div>
              </div>
              {/* PROFILE PHOTO */}
              <div>
                <div className="text-sm sm:text-[15px] mb-2 leading-[142%] text-dark-900 dark:text-white font-bold">
                  Profile Photo
                </div>

                <div className="rounded-lg overflow-hidden relative">
                  <img
                    className="size-[194px] h-[180px] max-sm:rounded-md object-cover object-center"
                    src={preview}
                    alt="main profile image"
                  />
                </div>
                {/* <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                /> */}

                {/* <button
                  type="button"
                  onClick={handleUploadClick}
                  className="h-9 w-full rounded-lg border text-sm sm:text-[15px] leading-[133%] cursor-pointer bg-[#F8F8F8] font-semibold text-dark-900 dark:text-white mt-3 dark:bg-transparent"
                >
                  Upload Photo
                </button> */}

                {/* <p
                  className="text-[#1264a3] dark:text-blue-600 font-normal text-center text-sm sm:text-[15px] leading-[142%] mt-3 cursor-pointer"
                  onClick={handleRemove}
                >
                  Remove Photo
                </p> */}
              </div>
            </div>
            {/* <div className="flex flex-col gap-2 w-full mt-5">
              <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                Name pronunciation
              </label>
              <input
                type="text"
                name="full name"
                className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out outline-none px-2 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white h-8 md:h-11 rounded-lg border"
                placeholder="Zoe (pronounced 'zo-ee')"
              />
              <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs">
                This could be a phonetic pronunciation, or an example of
                something your name sounds like.
              </p>
            </div> */}
            <div className="w-full mt-6">
              <label className="text-sm sm:text-[15px] leading-[142%] text-dark-900 dark:text-white font-medium md:font-bold">
                Time zone
              </label>
              <select
                className="text-xs sm:text-sm md:text-base lg:text-lg focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out mt-2 outline-none px-3 placeholder:text-dark-900 dark:placeholder:text-[#9A9B9E] leading-[142%] w-full text-dark-900 dark:text-white cursor-pointer dark:bg-dark-900 h-8 md:h-11 rounded-lg border"
                defaultValue="IST"
              >
                <option value="IST">
                  (UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi
                </option>
                <option value="PST">
                  (UTC-08:00) Pacific Time (US & Canada)
                </option>
                <option value="EST">
                  (UTC-05:00) Eastern Time (US & Canada)
                </option>
                <option value="GMT">(UTC+00:00) Greenwich Mean Time</option>
              </select>
              <p className="text-[#5e5d60] dark:text-white leading-[133%] text-xs mt-1">
                Your current time zone. Used to send summary and notification
                emails, for times in your activity feeds, and for reminders.
              </p>
            </div>
            <div className="flex gap-4 mt-12 justify-end w-full">
              <button
                onClick={(e) => handleCancel(e)}
                className="border px-6 cursor-pointer dark:hover:bg-[#1280C4] bg-dark-900 text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 hover:bg-transparent dark:hover:text-white text-sm dark:bg-white dark:text-dark-900 flex justify-center"
              >
                Cancel
              </button>
              <button
                className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
                onClick={(e) => handleSave(e)}
              >
                {updateLoading ? <SpinLoader /> : "Save Changes"}
              </button>
            </div>
          </form>
        </motion.dev>
      </div>
    </AnimatePresence>
  );
};

export default EditProfile;
