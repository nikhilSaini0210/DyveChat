import { X } from 'lucide-react';
import React, { useState } from 'react';
import WorkSpaceProfileImg from "../../assets/images/png/work-space-profile.png";
import { useDispatch, useSelector } from 'react-redux';
import { selectedWorkspace } from '../../store/workspace/selectedWorkspaceSlice';
import { updateWorkspaceLogo } from '../../store/workspace/actions';

const EditWorkspaceLogo = ({ setIsLogo }) => {
    const [selectedImage, setSelectedImage] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const { workspaceInfo } = useSelector(selectedWorkspace);
    const dispatch = useDispatch();


    const handleSaveChanges = () => {
        if (imageFile && workspaceInfo) {
            const slug = workspaceInfo?.slug;

            console.log("Image File:", imageFile?.name); // Log the image file

            const updateData = {
                slug: slug,
                file: imageFile,
            }

            dispatch(updateWorkspaceLogo(updateData))
            console.log("Update Data:", updateData); // Log the update data
           
            // const formData = new FormData();
            // formData.append('file', imageFile);
            // // Add any other data you want to send with the file here
            // for (let [key, value] of formData.entries()) {
            //     console.log(`${key}:`, value);
            // }
        } else {
            console.error("No image file selected.");
        }
        // setIsLogo(false);
        // setSelectedImage(null);
        // setImageFile(null); // Reset the image file state
        // document.getElementById('fileInput').value = ""; // Reset the file input value
    }


    const handleImageChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            console.log("Image URL:", file); // Log the image URL
            setImageFile(file);
            setSelectedImage(imageUrl);
        }
    };

    const triggerFileInput = () => {
        document.getElementById('fileInput').click();
    }

    return (
        <div className="w-full h-full fixed top-0 left-0 flex items-center justify-center">
            <div className="absolute w-full h-full top-0 left-0 bg-black opacity-45 z-[105]" onClick={() => setIsLogo(false)}></div>
            <div className="w-[500px] bg-white py-5 z-[200] relative rounded-md">
                <div className="flex items-center justify-between px-5">
                    <div className="text-black font-bold text-2xl">Edit a workspace logo</div>
                    <X className="text-black" onClick={() => setIsLogo(false)} />
                </div>
                <div className="flex flex-col items-center justify-center mt-5">
                    <img
                        className="rounded-xl size-[124px] shadow-[0px_0px_4px] object-cover object-center"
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
                        onClick={triggerFileInput}
                        type="button"
                        className="max-w-[122px] mt-7 h-9 border border-[#5e5d6073] rounded-lg text-sm text-dark-900 dark:bg-transparent dark:border dark:text-white font-medium bg-white flex items-center justify-center w-full cursor-pointer"
                    >
                        Upload Image
                    </button>
                    <button
                        onClick={handleSaveChanges}
                        // disabled={!imageFile}
                        type="button"
                        className="max-w-[122px] mt-7 h-9 border border-[#5e5d6073] rounded-lg text-sm text-dark-900 dark:bg-transparent dark:border dark:text-white font-medium bg-white flex items-center justify-center w-full cursor-pointer">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
}

export default EditWorkspaceLogo;