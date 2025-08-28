import React, { useEffect, useState } from "react";
import PageLogoImg from "../../assets/images/png/slack_logo.svg";
import PageLogo from "../../assets/images/png/page-logo.png";
import SlackDarkIcon from "../../assets/images/svg/slack-icon.svg";
import ProfileImg from "../../assets/images/png/profile.png";
import { Link, useLocation } from "react-router-dom";
import { onJoinInvited } from "../../store/workspace/actions";
import makeRequest from "../../service/makeRequest";
import { API_ENDPOINTS, COOKIES_KEYS } from "../../service/config";
import SpinLoader from "../common/Loader/SpinLoader";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
} from "../../utilis/localStorage";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { showNotification } from "../../service/Notification/notificationToast";

const AcceptInvitation = () => {
  const location = useLocation();
  const [inviteToken, setInviteToken] = useState(null);
  const [name, setName] = useState("");
  const [inviterData, setInviterData] = useState(null);
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);

  const onJoinInvite = async (e) => {
    e.preventDefault();
    if (name.length === 0) {
      showNotification.error("Please enter your name.");
      return;
    }
    if (!inviteToken) {
      showNotification.error("You have not a valid token or expire token.");
      return;
    }

    const invitedToken = {
      token: inviteToken,
    };

    setLoading(true);

    try {
      const res = await onJoinInvited(invitedToken, slug);
      if (res?.success) {
        await removeLocalStorageItem(COOKIES_KEYS.ACCEPT_INVITE);
        setLoading(false);
      } else {
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInviterData = async (token) => {
    try {
      const response = await makeRequest({
        method: "POST",
        url: API_ENDPOINTS.GET_INVITER,
        data: { token },
      });

      if (response?.data?.success) {
        const res = response?.data?.data;
        setSlug(res?.workspace?.slug);
        setInviterData(res);
      }
    } catch (error) {
      showNotification.error(error?.response?.data?.message);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    const searchParams = new URLSearchParams(location?.search);
    const token = searchParams.get("token");
    if (token) {
      fetchInviterData(token);
      setInviteToken(token);
    }
  }, [location.search]);

  useEffect(() => {
    if (location?.state) {
      const workspaceData = location?.state?.invite;
      if (workspaceData) {
        setInviterData(workspaceData);
        setInviteToken(workspaceData?.token);
        setSlug(workspaceData?.workspace?.slug);
      }
    }
  }, [location?.state]);

  useEffect(() => {
    const chackLocal = async () => {
      const inviteData = await getLocalStorageItem(COOKIES_KEYS.ACCEPT_INVITE);
      if (inviteData) {
        setDataLoading(true);
        fetchInviterData(inviteData?.token);
        setInviteToken(inviteData?.token);
      }
    };
    chackLocal();
  }, []);

  return (
    <>
      {dataLoading ? (
        <FullPageLoader />
      ) : (
        <div className="flex flex-col justify-between h-screen">
          <div>
            <div className="w-full px-4 bg-[#f4ede480] dark:bg-dark-600 pt-12 pb-8 relative">
              <div className="max-w-[530px] mx-auto w-full">
                <img
                  className="mx-auto w-14 pulse-scale"
                  width={102}
                  height={26}
                  src={PageLogo}
                  alt="slack logo"
                />
                <h2 className="font-sans mt-8 text-center leading-[110%] text-dark-900 dark:text-white text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
                  Join {inviterData?.workspace?.name} on Chat by dyve
                </h2>
                <p className="sm:text-base text-center lg:mt-4 text-sm md:text-lg leading-[150%] text-dark-900 dark:text-white mt-2 sm:mt-3">
                  {inviterData?.workspace?.name} is where work happens for
                  companies of all sizes.
                </p>
                <div className="flex justify-center mt-4 gap-1">
                  <div className="flex items-center">
                    {inviterData?.workspace?.memberAvatars?.length > 0
                      ? inviterData?.workspace?.memberAvatars?.map(
                          (mem, index) => {
                            if (index > 2) {
                              return null;
                            }

                            return (
                              <img
                                key={index}
                                className="border rounded-md !border-white wave-animation wave-delay-1 relative z-30"
                                width={48}
                                height={48}
                                src={mem?.avatar ? mem?.avatar : ProfileImg}
                                alt="profile image"
                              />
                            );
                          }
                        )
                      : inviterData?.workspaceMembers?.length > 0 &&
                        inviterData?.workspaceMembers?.map((mem, index) => {
                          if (index > 2) {
                            return null;
                          }

                          return (
                            <img
                              key={index}
                              className="border rounded-md !border-white wave-animation wave-delay-1 relative z-30"
                              width={48}
                              height={48}
                              src={mem?.avatar ? mem?.avatar : ProfileImg}
                              alt="profile image"
                            />
                          );
                        })}
                  </div>
                </div>
                {inviterData?.workspace?.members ? (
                  inviterData?.workspace?.members.length > 2 ? (
                    <p className="text-center mt-1 dark:text-white text-sm leading-[142%] capitalize text-[#1d1c1db3]">
                      <span className="capitalize">
                        {
                          inviterData?.workspace?.members?.[0]?.userDisplay
                            ?.name
                        }
                      </span>
                      ,{" "}
                      <span className="capitalize">
                        {
                          inviterData?.workspace?.members?.[1]?.userDisplay
                            ?.name
                        }
                      </span>{" "}
                      and {inviterData?.workspace?.members?.length - 2} other
                      has already joined.
                    </p>
                  ) : inviterData?.workspace?.members &&
                    inviterData?.workspace?.members?.length === 1 ? (
                    <p className="text-center mt-1 dark:text-white text-sm leading-[142%] text-[#1d1c1db3]">
                      <span className="capitalize">
                        {
                          inviterData?.workspace?.members?.[0]?.userDisplay
                            ?.name
                        }
                      </span>{" "}
                      has already joined.
                    </p>
                  ) : (
                    <p className="text-center mt-1 dark:text-white text-sm leading-[142%]  text-[#1d1c1db3]">
                      <span className="capitalize">
                        {
                          inviterData?.workspace?.members?.[0]?.userDisplay
                            ?.name
                        }
                      </span>{" "}
                      and{" "}
                      <span className="capitalize">
                        {
                          inviterData?.workspace?.members?.[1]?.userDisplay
                            ?.name
                        }
                      </span>{" "}
                      has already joined.
                    </p>
                  )
                ) : inviterData?.workspaceMembers.length > 2 ? (
                  <p className="text-center mt-1 dark:text-white text-sm leading-[142%] text-[#1d1c1db3]">
                    <span className="capitalize">
                      {inviterData?.workspaceMembers?.[0]?.name}
                    </span>
                    ,{" "}
                    <span className="capitalize">
                      {inviterData?.workspaceMembers?.[1]?.name}
                    </span>{" "}
                    and {inviterData?.workspaceMembers?.length - 2} other has
                    already joined.
                  </p>
                ) : inviterData?.workspaceMembers &&
                  inviterData?.workspaceMembers?.length === 1 ? (
                  <p className="text-center mt-1 dark:text-white text-sm leading-[142%] text-[#1d1c1db3]">
                    <span className="capitalize">
                      {inviterData?.workspaceMembers?.[0]?.name}
                    </span>{" "}
                    has already joined.
                  </p>
                ) : (
                  <p className="text-center mt-1 dark:text-white text-sm leading-[142%] text-[#1d1c1db3]">
                    <span className="capitalize">
                      {inviterData?.workspaceMembers?.[0]?.name}
                    </span>{" "}
                    and{" "}
                    <span className="capitalize">
                      {inviterData?.workspaceMembers?.[1]?.name}
                    </span>{" "}
                    has already joined.
                  </p>
                )}
              </div>
            </div>
            <div className="mt-8 px-4">
              <p className="text-center dark:text-white leading-[142%] text-dark-900">
                You’re accepting an invitation sent to{" "}
                <span className="font-semibold">
                  {inviterData?.workspace?.createdBy?.email ??
                    inviterData?.inviter?.name}
                </span>
              </p>
              <form className="w-full max-w-[400px] mx-auto">
                <input
                  type="text"
                  className="h-11 leading-[133%] mt-8 text-sm outline-none rounded-lg px-3 placeholder:text-[#5E5D60] dark:text-white border w-full focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <button
                  onClick={(e) => onJoinInvite(e)}
                  className="max-w-[405px] items-center flex justify-center w-full h-11 border px-4 cursor-pointer bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-lg font-bold hover:bg-transparent hover:text-dark-900 dark:text-white text-sm  dark:hover:bg-white dark:hover:text-dark-900 mt-5"
                >
                  {loading ? <SpinLoader /> : "Continue"}
                </button>
                <p className="text-xs leading-[133%] text-[#1d1c1db3] mt-4 dark:text-white">
                  By continuing, you’re agreeing to our{" "}
                  <Link className="text-[#1264a3]" to={""}>
                    User Terms of Service
                  </Link>
                  . Additional disclosures are available in our{" "}
                  <Link className="text-[#1264a3]" to={""}>
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link className="text-[#1264a3]" to={""}>
                    Cookie Policy
                  </Link>
                </p>
                {/* <div className="flex justify-center items-center gap-4 max-w-[500px] mx-auto">
                <div className="w-full h-px bg-[#5e5d6073]"></div>
                <span>OR</span>
                <div className="w-full h-px bg-[#5e5d6073]"></div>
              </div>
              <button
                type="button"
                className="border-[#5e5d6073] cursor-pointer flex items-center justify-center gap-2 border-[2px] font-bold outline-none w-full rounded-xl px-3 h-11 mb-4 text-lg"
              >
                <GoogleIcon /> Sign In With Google
              </button>
              <button
                type="button"
                className="border-[#5e5d6073] cursor-pointer flex items-center justify-center gap-2 border-[2px] font-bold outline-none w-full rounded-xl px-3 h-11 mb-4 text-lg"
              >
                <AppleIcon /> Sign In With Apple
              </button> */}
              </form>
            </div>
          </div>
          <div className="flex items-center flex-wrap gap-3 sm:gap-4 md:gap-6 justify-center py-6">
            <Link className="text-[#696969] hover:text-dark-900 dark:hover:text-[#1264a3] duration-300 dark:text-white text-sm" to="/home">
              Privacy & Terms
            </Link>
            <Link className="text-[#696969] hover:text-dark-900 dark:hover:text-[#1264a3] duration-300 dark:text-white text-sm" to="/home">
              Contact Us
            </Link>
            {/* <Link
                className="text-[#696969] flex items-center gap-2 dark:text-white text-sm"
                to="/home"
              >
                <RiGlobalLine /> Change region
              </Link> */}
          </div>
        </div>
      )}
    </>
  );
};

export default AcceptInvitation;
