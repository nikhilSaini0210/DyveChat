import { useEffect, useRef } from "react";

const PeopleView = ({
  person,
  prePerson,
  isMain = false,
  isExpanded,
  streamURLRef,
}) => {
  const videoRef = useRef(null);

  console.log("streamURL---------", streamURLRef);

  useEffect(() => {
    const stream = streamURLRef.current?.[person?.userId];

    if (
      videoRef.current &&
      person?.videoEnabled &&
      stream &&
      stream.getVideoTracks().length > 0
    ) {
      // console.log("Setting stream to video element", stream);
      videoRef.current.srcObject = stream;
    }
  }, [person?.videoEnabled, person?.userId, streamURLRef]);

  return (
    <>
      {person?.videoEnabled && streamURLRef.current?.[person.userId] ? (
        <video
          key={person.userId + "-video"}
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
          {prePerson?.userDisplay?.avatar ? (
            <img
              src={prePerson?.userDisplay?.avatar}
              alt={prePerson?.userDisplay?.name || "Participant"}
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
              {prePerson?.userDisplay?.name?.substring(0, 1).toUpperCase() ||
                "?"}
            </div>
          )}
        </>
      )}
    </>
  );
};

export default PeopleView;
