import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { liveHuddleStore } from "../../../store/huddle/liveHuddleSlice";
import { workspaceProfile } from "../../../store/workspaceProfile/slice";

const UserView = ({ localStream, isMain = false, isExpanded }) => {
  const { videoOn } = useSelector(liveHuddleStore);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const videoRef = useRef(null);
  // console.log("localStream========", localStream);

  useEffect(() => {
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);
  return (
    <>
      {localStream && videoOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover ${
            isMain ? "object-center" : "object-top"
          }`}
        />
      ) : (
        <>
          {workspaceProfileInfo?.userDisplay?.avatar ? (
            <img
              src={workspaceProfileInfo?.userDisplay?.avatar}
              alt={workspaceProfileInfo?.userDisplay?.name || "Participant"}
              className="w-full h-full object-center object-cover"
            />
          ) : (
            <div
              className={`flex items-center justify-center font-semibold text-white bg-indigo-600
                      ${
                        isExpanded
                          ? "text-3xl md:text-4xl w-full h-full"
                          : "text-xl w-full h-full"
                      }
                      dark:bg-indigo-700`}
            >
              {workspaceProfileInfo?.userDisplay?.name?.substring(0, 1).toUpperCase() ||
                "?"}
            </div>
          )}
        </>
      )}
    </>
  );
};

export default UserView;
