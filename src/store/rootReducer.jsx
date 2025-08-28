import { combineReducers } from "redux";
import userReducer from "./auth/slice";
import profileReducer from "./profile/slice";
import workspacesReducer from "./workspace/slice";
import createdWorkspaceReducer from "./workspace/createdSlice";
import singleWorkspaceReducer from "./workspace/singleWorkSpaceSlice";
import selectedWorkspaceReducer from "./workspace/selectedWorkspaceSlice";
import deleteWorkspaceReducer from "./workspace/deleteSlice";
import updateWorkspaceReducer from "./workspace/updateSlice";
import pendingInvitesReducer from "./workspace/pendingInvitesSlice";
import authReducer from "./auth/authSlice";
import onboardingReducer from "./auth/onboardingSlice";
import myChanelsReducer from "./channels/mychannelsSlice";
import sendInviteReducer from "./workspace/sendInviteSlice";
import getAllChannelsMembersReducer from "./channels/channelMembersSlice";
import allDmsReducer from "./messages/dmsSlice";
import workspaceProfileReducer from "./workspaceProfile/slice";
import wsMembersReducer from "./workspace/workspaceMembersSlice";
import currentStatusChoicesReducer from "./statusupdate/slice";
import dmSpecificReducer from "./messages/specificDmSlice";
import getChannelReducer from "./channels/channelSlice";
import userProfileReducer from "./workspaceProfile/userProfileSlice";
import oldMessagesReducer from "./messages/oldMessagesSlice";
import typingStatusReducer from "./messages/typingStatusSlice";
import userRegisterToSocketReducer from "./auth/socketUserRegisterSlice";
import channelMessagesReducer from "./messages/channelMessagesSlice";
import unReadCounterReeducer from "./messages/unReadCounterSlice";
import userRegisterToNotificationReducer from "./notificstion/notificationUserRegister";
import huddleReducer from "./huddle/huddleSlice";
import channelReactionReducer from "./reactions/channelReactionsSlice";
import joinHuddleReducer from "./huddle/joinHuddleSlice";
import stateHuddleMembersReducer from "./huddle/huddleMembersSlice";
import huddleParticipantMembersReducer from "./huddle/participantMembersSlice";
import mediaToggledReducer from "./huddle/mediaToggleSlice";
import threadMessagesReducer from "./thread/slice";
import liveHuddleStoreReducer from "./huddle/liveHuddleSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  user: userReducer,
  onboarding: onboardingReducer,
  profile: profileReducer,
  workspaceProfile: workspaceProfileReducer,
  workspaces: workspacesReducer,
  createdWorkspace: createdWorkspaceReducer,
  singleWorkspace: singleWorkspaceReducer,
  selectedWorkspace: selectedWorkspaceReducer,
  deleteWorkspace: deleteWorkspaceReducer,
  updateWorkspace: updateWorkspaceReducer,
  sendInvite: sendInviteReducer,
  pendingInvites: pendingInvitesReducer,
  myChannels: myChanelsReducer,
  getAllChannelsMembers: getAllChannelsMembersReducer,
  allDms: allDmsReducer,
  wsMembers: wsMembersReducer,
  currentStatusChoices: currentStatusChoicesReducer,
  dmSpecific: dmSpecificReducer,
  getChannel: getChannelReducer,
  userProfile: userProfileReducer,
  oldMessages: oldMessagesReducer,
  typingStatus: typingStatusReducer,
  userRegisterToSocket: userRegisterToSocketReducer,
  channelMessages: channelMessagesReducer,
  unReadCounter: unReadCounterReeducer,
  userRegisterToNotification: userRegisterToNotificationReducer,
  huddle: huddleReducer,
  joinHuddle: joinHuddleReducer,
  channelReaction: channelReactionReducer,
  stateHuddleMembers: stateHuddleMembersReducer,
  huddleParticipantMembers: huddleParticipantMembersReducer,
  mediaToggled: mediaToggledReducer,
  threadMessages: threadMessagesReducer,
  liveHuddleStore: liveHuddleStoreReducer,
});
