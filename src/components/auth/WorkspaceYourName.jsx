import React, { useEffect, useRef, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import WorkSpaceProfileImg from "../../assets/images/png/work-space-profile.png";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SpinLoader from "../common/Loader/SpinLoader";
import { createWorkspace } from "../../store/workspace/actions";
import { createdWorkspace } from "../../store/workspace/createdSlice";
import { navigateTo } from "../../utilis/navigationRef";

const WorkSpaceYourName = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const location = useLocation();
  const workspaceName = location?.state?.companyName || "";
  const [name, setName] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const dispatch = useDispatch();
  const { isLoading } = useSelector(createdWorkspace);
  const nameInputRef = useRef(null);

  const onChangeName = (e) => {
    setName(e.target.value);
    const value = e.target.value;
    if (value) {
      const imageName = `https://api.dicebear.com/7.x/initials/svg?seed=${value}`;
      setSelectedImage(imageName);
    } else {
      setSelectedImage(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim() === "" || workspaceName.trim() === "") {
      return;
    }
    const workspaceData = {
      name: name,
      description: workspaceName,
      allowPublicInvites: true,
    };
    const file = imageFile;
    dispatch(createWorkspace(workspaceData, file));
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);
      setImageFile(file);
    }
  };

  const triggerFileInput = () => {
    document.getElementById("fileInput").click();
  };

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  return (
    <div>
      <AppLayout
        isWorkspace={true}
        workspaceName={workspaceName && workspaceName}
      >
        <div className="p-4 sm:p-6 !pb-20 md:p-8 lg:p-12 dark:bg-[#191B1E] w-full h-screen overflow-y-scroll scrollbar  max-md:pb-48">
          <form className="max-w-[636px] w-full pb-30" onSubmit={handleSubmit}>
            <p className="text-xs font-medium dark:text-white text-[#5e5d60]">
              Step 2 of 3
            </p>
            <h2 className="leading-[100%] text-dark-900 dark:text-white font-sans text-3xl lg:text-5xl w-full mt-3">
            Add a short description for your  workspace
            </h2>
            <p className="mt-4 text-dark-900 dark:text-white leading-[150%] w-full">
            Adding a description and profile photo helps your teammates learn more about your workspace.

            </p>
            <input
              className="h-9 w-full focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out rounded-md border mt-7 outline-none placeholder:text-[#5e5d60] px-3 text-sm dark:placeholder:text-gray-400"
              placeholder="Enter description"
              type="text"
              required
              value={name}
              onChange={(e) => onChangeName(e)}
              ref={nameInputRef}
            />
            {/* <div className="text-dark-900 dark:text-white text-sm leading-[150%] mt-7">
              <span className="font-bold">Your profile photo</span>{" "}
              {"(optional)"}
            </div>
            <p className="text-dark-900 dark:text-white text-sm leading-[150%] mt-1">
              Help your teammates know they’re talking to the right person.
            </p> */}
            {/* <img
              className="mt-4 rounded-xl size-[124px] shadow-[0px_0px_4px] object-cover object-center"
              width={124}
              height={124}
              src={selectedImage || WorkSpaceProfileImg}
              alt="work space"
            />
            <input
              id="fileInput"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            <button
              type="button"
              className="max-w-[122px] mt-7 h-9 border border-[#5e5d6073] rounded-lg text-sm text-dark-900 dark:bg-transparent dark:border dark:text-white font-medium bg-white flex items-center justify-center w-full cursor-pointer"
              onClick={triggerFileInput}
            >
              Upload Image
            </button> */}
            <button
              type="submit"
              className="border px-4 cursor-pointer dark:bg-[#1280C4] hover:bg-transparent hover:text-dark-900 bg-dark-900 text-white duration-300 py-2 rounded-lg font-bold flex justify-center dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 w-[122px] mt-4 lg:mt-7"
              onClick={handleSubmit}
              disabled={isLoading || name.trim() === ""}
            >
              {isLoading ? <SpinLoader /> : "Next"}
            </button>
          </form>
        </div>
      </AppLayout>
    </div>
  );
};

export default WorkSpaceYourName;
