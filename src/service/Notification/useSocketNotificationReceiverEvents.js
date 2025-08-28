import { useCallback, useEffect } from "react";
import { NOTIFICATION_TYPE, SOCKET_EVENTS } from "../config";
import { notificationService } from "./notification";
import { navigateTo } from "../../utilis/navigationRef";
import { showNotification } from "./notificationToast";
import { getNotificationSocket } from "./notificationSocket";
import { useDispatch } from "react-redux";
import {
  fetchAllChannelMembers,
  getOwnChannels,
} from "../../store/channels/actions";
import { capitalizeFirstWord } from "../../utilis/nameCapitalize";
import { fetchAllDms } from "../../store/messages/actions";
import { fetchAllMembersInWorkspace } from "../../store/workspace/actions";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import {
  startWorkspaceMemberRemoved,
  successWorkspaceMemberRemoved,
} from "../../store/workspace/workspaceMembersSlice";

export const useSocketNotificationReceiverEvents = ({
  isUserToNotification,
  userInfo,
  workspaceProfileInfo,
}) => {
  const socket = getNotificationSocket();
  const dispatch = useDispatch();

  // NOTIFICATIONS

  const handleWorkspaceMemberJoined = useCallback(
    (data) => {
      if (isUserToNotification) {
        if (
          !document.hasFocus() &&
          userInfo?._id !== data?.sender?.userId &&
          workspaceProfileInfo?.workspaceId === data?.source?.entityId
        ) {
          dispatch(startWorkspaceMemberRemoved());
          const dataW = {
            workspaceId: data?.source?.entityId,
          };

          dispatch(
            fetchAllMembersInWorkspace({
              workspaceId: dataW?.workspaceId,
              isRefresh: false,
            })
          );
          dispatch(fetchAllDms(dataW, false));
          dispatch(successWorkspaceMemberRemoved());
          const msg = capitalizeFirstWord(data?.content?.body);
          notificationService
            .pushNotification({
              title: data?.content?.title,
              body: msg,
              logo: data?.sender?.avatar,
              onClick: () => {
                window.focus();
              },
            })
            .catch((error) => {
              console.error("Failed to show notification:", error);
            });
        } else {
          if (
            userInfo?._id !== data?.sender?.userId &&
            workspaceProfileInfo?.workspaceId === data?.source?.entityId
          ) {
            dispatch(startWorkspaceMemberRemoved());
            const dataW = {
              workspaceId: data?.source?.entityId,
            };
            dispatch(
              fetchAllMembersInWorkspace({
                workspaceId: dataW?.workspaceId,
                isRefresh: false,
              })
            );
            dispatch(fetchAllDms(dataW, false));
            dispatch(successWorkspaceMemberRemoved());
            const msg = capitalizeFirstWord(data?.content?.body);
            showNotification.success(msg);
          }
        }
      }
    },
    [
      dispatch,
      isUserToNotification,
      userInfo?._id,
      workspaceProfileInfo?.workspaceId,
    ]
  );

  const handleNotification = useCallback(
    (data) => {
      if (isUserToNotification) {
        switch (data?.type) {
          case NOTIFICATION_TYPE.CHANNEL_ADDED:
            if (
              !document.hasFocus() &&
              userInfo?._id !== data?.sender?.userId &&
              workspaceProfileInfo?.workspaceId ===
                data?.source?.context?.workspaceId
            ) {
              dispatch(
                getOwnChannels({
                  workspaceId: data?.source?.context?.workspaceId,
                  isRefresh: false,
                  isNaviagte: false,
                })
              );
              dispatch(fetchAllChannelMembers(data?.source?.entityId));
              const msg =
                userInfo?._id === data?.metadata?.newMemberId
                  ? data?.content?.body
                  : `New member has been added to ${data?.source?.entityName}.`;
              notificationService
                .pushNotification({
                  title: data?.content?.title,
                  body: msg,
                  onClick: () => {
                    window.focus();
                    const cwIds = {
                      channelId: data?.source?.entityId,
                      workspaceId: data?.source?.context?.workspaceId,
                    };
                    navigateTo(`/home/channel/${data?.source?.entityName}`, {
                      cwIds,
                    });
                  },
                })
                .catch((error) => {
                  console.error("Failed to show notification:", error);
                });
            } else {
              if (
                userInfo?._id !== data?.sender?.userId &&
                workspaceProfileInfo?.workspaceId ===
                  data?.source?.context?.workspaceId
              ) {
                dispatch(
                  getOwnChannels({
                    workspaceId: data?.source?.context?.workspaceId,
                    isRefresh: false,
                    isNaviagte: false,
                  })
                );
                dispatch(fetchAllChannelMembers(data?.source?.entityId));
                const msg =
                  userInfo?._id === data?.metadata?.newMemberId
                    ? data?.content?.body
                    : `New member has been added to ${data?.source?.entityName}.`;
                showNotification.success(msg);
              }
            }
            break;
          case NOTIFICATION_TYPE.CHANNEL_REMOVED:
            console.log(data)
            if (
              !document.hasFocus() &&
              userInfo?._id !== data?.sender?.userId &&
              workspaceProfileInfo?.workspaceId ===
                data?.source?.context?.workspaceId
            ) {
              dispatch(
                getOwnChannels({
                  workspaceId: data?.source?.context?.workspaceId,
                  isRefresh: false,
                  isNaviagte: true,
                })
              );
              dispatch(fetchAllChannelMembers(data?.source?.entityId));
              notificationService
                .pushNotification({
                  title: data?.content?.title,
                  body:
                    userInfo?._id === data?.metadata?.newMemberId
                      ? data?.content?.body
                      : "One member removed from the channel.",
                  onClick: () => {
                    window.focus();
                  },
                })
                .catch((error) => {
                  console.error("Failed to show notification:", error);
                });
            } else {
              if (
                userInfo?._id !== data?.sender?.userId &&
                workspaceProfileInfo?.workspaceId ===
                  data?.source?.context?.workspaceId
              ) {
                dispatch(
                  getOwnChannels({
                    workspaceId: data?.source?.context?.workspaceId,
                    isRefresh: false,
                    isNaviagte: true,
                  })
                );
                dispatch(fetchAllChannelMembers(data?.source?.entityId));
                showNotification.success(data?.content?.body);
              }
            }
            break;
          case NOTIFICATION_TYPE.WORKSPACE_REMOVED:
            if (
              !document.hasFocus() &&
              userInfo?._id !== data?.sender?.userId &&
              workspaceProfileInfo?.workspaceId ===
                data?.source?.context?.workspaceId
            ) {
              dispatch(startWorkspaceMemberRemoved());
              if (userInfo?._id === data?.metadata?.newMemberId) {
                dispatch(changeWorkspaceResets());
                navigateTo("/get-started");
              } else {
                const dataW = {
                  workspaceId: data?.source?.context?.workspaceId,
                };
                dispatch(
                  fetchAllMembersInWorkspace({
                    workspaceId: dataW?.workspaceId,
                    isRefresh: false,
                  })
                );
                dispatch(fetchAllDms(dataW, false));
                dispatch(successWorkspaceMemberRemoved());
              }
              notificationService
                .pushNotification({
                  title: data?.content?.title,
                  body:
                    userInfo?._id === data?.metadata?.newMemberId
                      ? data?.content?.body
                      : "One member removed from the workspace.",
                  onClick: () => {
                    window.focus();
                    if (userInfo?._id === data?.userId) {
                      navigateTo("/get-started");
                    }
                  },
                })
                .catch((error) => {
                  console.error("Failed to show notification:", error);
                });
            } else {
              if (
                userInfo?._id !== data?.sender?.userId &&
                workspaceProfileInfo?.workspaceId ===
                  data?.source?.context?.workspaceId
              ) {
                dispatch(startWorkspaceMemberRemoved());
                if (userInfo?._id === data?.metadata?.newMemberId) {
                  dispatch(changeWorkspaceResets());
                  navigateTo("/get-started");
                } else {
                  const dataW = {
                    workspaceId: data?.source?.context?.workspaceId,
                  };
                  dispatch(
                    fetchAllMembersInWorkspace({
                      workspaceId: dataW?.workspaceId,
                      isRefresh: false,
                    })
                  );
                  dispatch(fetchAllDms(dataW, false));
                  dispatch(startWorkspaceMemberRemoved());
                }
                showNotification.success(
                  userInfo?._id === data?.metadata?.newMemberId
                    ? data?.content?.body
                    : "One member removed from the workspace."
                );
              }
            }
            break;
          default:
            break;
        }
      }
    },
    [
      dispatch,
      isUserToNotification,
      userInfo?._id,
      workspaceProfileInfo?.workspaceId,
    ]
  );

  const handleInitialNotification = useCallback(
    (data) => {
      if (isUserToNotification) {
        console.log("handleInitialNotification===========>");
        console.log("========>", data);
      }
    },
    [isUserToNotification]
  );

  useEffect(() => {
    if (!socket?.connected) {
      console.warn("Socket not connected");
      return;
    }

    const events = {
      //NOTIFICATIONS
      [SOCKET_EVENTS.RECEIVER.NOTIFICATION]: handleNotification,
      [SOCKET_EVENTS.RECEIVER.INITIAL_NOTIFICATION]: handleInitialNotification,
      [SOCKET_EVENTS.RECEIVER.WORKSPACE_MEMBER_JOINED]:
        handleWorkspaceMemberJoined,
    };

    // Attach event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        Object.entries(events).forEach(([event, handler]) => {
          socket.off(event, handler);
        });
      }
    };
  }, [
    handleNotification,
    handleInitialNotification,
    handleWorkspaceMemberJoined,
    socket,
  ]);
};
