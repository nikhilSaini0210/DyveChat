import { X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { updateWorkspace } from "../../store/workspace/actions";
import SpinLoader from "../common/Loader/SpinLoader";
import { clearUpdateState, updatedWorkspace } from "../../store/workspace/updateSlice";


const EditWorkspace = ({ onEdit }) => {
    const [workspaceName, setWorkspaceName] = useState("");
    const [name, setName] = useState("");
    const dispatch = useDispatch();
    const { workspaceInfo } = useSelector(selectedWorkspace);
    const { loading, success } = useSelector(updatedWorkspace);

    const handleSaveChanges = () => {
        let workspaceData;
        if (workspaceName) {
            workspaceData = {
                name: workspaceName,
            }
        }
        if (name) {
            workspaceData = {
                ...workspaceData,
                description: name,
            }
        }
        if (workspaceInfo && workspaceData) {
            const slug = workspaceInfo?.slug;

            const updatedData = {
                slug: slug,
                data: workspaceData,
            }
            dispatch(updateWorkspace(updatedData));
        } else {
            onEdit(false);
        }
    }

    useEffect(() => {
        if (success) {
            onEdit(false);
            dispatch(clearUpdateState());
        }
    }, [dispatch, onEdit, success])

    return (
        <div className="w-full h-full fixed top-0 left-0 flex items-center justify-center">
            <div className="absolute w-full h-full top-0 left-0 bg-black opacity-45 z-[105]" onClick={() => onEdit(false)}></div>
            <div className="w-[500px] bg-white py-5 z-[200] relative rounded-md">
                <div className="flex items-center justify-between px-5">
                    <div className="text-black font-bold text-2xl">Edit a workspace</div>
                    <X className="text-black" onClick={() => onEdit(false)} />
                </div>
                <div className="px-5 mt-5">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="workspace-name" className="text-sm font-semibold">Workspace name</label>
                        <input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} type="text" id="workspace-name" className="border border-gray-300 rounded-md p-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out" placeholder="Enter workspace name" />
                    </div>
                    <div className="flex flex-col gap-2 mt-4">
                        <label htmlFor="workspace-url" className="text-sm font-semibold">Name</label>
                        <input value={name} onChange={(e) => setName(e.target.value)} type="text" id="name" className="border border-gray-300 rounded-md p-2 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out" placeholder="Enter name" />
                    </div>
                    <button disabled={loading} onClick={handleSaveChanges} className="bg-blue-500 text-white py-2 px-4 rounded-md mt-4">
                        {
                            loading ? <SpinLoader /> : "Save changes"
                        }
                    </button>
                </div>
            </div>
        </div>
    );
}


export default EditWorkspace;