import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  ALTER_USER,
  LIST_USER,
  GET_USER,
  GET_PROFILE,
  UPDATE_PROFILE,
  DELETE_USER,
  USER_ROLE_OPTIONS,
  LIST_PROJECTS,
  GET_PROJECT_DETAILS,
  PROJECT_ACTIVITY_LOGS,
  ADD_PROJECT,
  UPDATE_PROJECT,
  DELETE_PROJECT,
  PROJECT_CHANNELS,
  REPORT_BLOCKS,
  SAVE_REPORT_BLOCK,
  REPORT_TABLE_ROWS,
  SAVE_REPORT_TABLE_ROW,
  DELETE_REPORT_TABLE_ROW,
  LIST_CHANNELS,
  SAVE_CHANNEL,
  DELETE_CHANNEL,
  LIST_SEGMENTS,
  SAVE_SEGMENT,
  DELETE_SEGMENT,
  LIST_CLIENT_TARGETS,
  SAVE_CLIENT_TARGETS,
  ACTIVITY_METADATA,
  LIST_ACTIVITIES,
  LIST_LEADS,
  LIST_TASKS,
  GET_ACTIVITY,
  ADD_ACTIVITY,
  ADD_ACTIVITY_HISTORY_LOG,
  UPDATE_ACTIVITY,
  DELETE_ACTIVITY,
  IMPORT_ACTIVITIES,
  FETCH_MENUS,
  GET_MENU_DETAILS,
  FORGOT_PASSWORD,
  LIST_REPORTED_USERS,
  SET_REPORT_STATUS,
  LIST_BANNED_USERS,
  UNBAN_USER,
  GET_ROLE_LIST,
  SAVE_ROLE_DATA,
  GET_ROLE_DETAILS,
  UPDATE_ROLE_STATUS,
  DELETE_ROLE,
  FETCH_MENU_PERMISSIONS,
  FETCH_ROLE_PERMISSIONS,
  UPDATE_ROLE_PERMISSIONS,
} from "@/constants/ApplicationUrl";
import Api from "@/utils/Api";

export const alterUser = createAsyncThunk(
  "data/alterUser",
  async (/** @type {FormData} */ formData, { rejectWithValue }) => {
    try {
      const response = await Api.POSTDATA(ALTER_USER, formData);
      console.log("Alter User response:", response);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Role save failed. Please try again later.",
      });
    }
  }
);

export const fetchRoleData = createAsyncThunk(
  "data/fetchRoleData",
  async (/** @type {{ searchText: string, status: string }} */ data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(GET_ROLE_LIST, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to fetch role data. Please try again later." });
    }
  }
);

export const saveRoleData = createAsyncThunk(
  "data/saveRoleData",
  async (/** @type {{ id: string, name: string, rolePrefix: string, description: string, isActive: boolean }} */ formData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_ROLE_DATA, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Role save failed. Please try again later." });
    }
  }
);

export const deatilsRoleData = createAsyncThunk(
  "data/deatilsRoleData",
  async (/** @type {string} */ slug, { rejectWithValue }) => {
    try {
      const response = await Api.POST(GET_ROLE_DETAILS, { slug });
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to fetch role data. Please try again later." });
    }
  }
);

export const updateRoleStatus = createAsyncThunk(
  "data/updateRoleStatus",
  async (/** @type {{ slug: string, isActive: boolean }} */ roleData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(UPDATE_ROLE_STATUS, roleData);
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to update role status. Please try again later." });
    }
  }
);

export const deleteRoleData = createAsyncThunk(
  "data/deleteRoleData",
  async (/** @type {{ roleSlug: string }} */ { roleSlug }, { rejectWithValue }) => {
    try {
      const response = await Api.POST(DELETE_ROLE, { slug: roleSlug });
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to delete role data. Please try again later." });
    }
  }
);

export const fetchMenuPermissions = createAsyncThunk(
  "data/fetchMenuPermissions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(FETCH_MENU_PERMISSIONS);
      return response;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to fetch menu permissions. Please try again later." });
    }
  }
);

export const fetchRolePermissions = createAsyncThunk(
  "data/fetchRolePermissions",
  async (/** @type {string} */ roleId, { rejectWithValue }) => {
    try {
      const response = await Api.GET(`${FETCH_ROLE_PERMISSIONS}/${roleId}`);
      return response;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to fetch role permissions. Please try again later." });
    }
  }
);

export const updateRolePermissions = createAsyncThunk(
  "data/updateRolePermissions",
  async (/** @type {{ roleId: string, permissionKeys: string[] }} */ { roleId, permissionKeys }, { rejectWithValue }) => {
    try {
      const response = await Api.POST(UPDATE_ROLE_PERMISSIONS, { roleId, permissionKeys });
      return response.data;
    } catch (error) {
      return rejectWithValue({ message: error.response?.data?.message || "Failed to update role permissions. Please try again later." });
    }
  }
);

export const fetchUserList = createAsyncThunk(
  "data/fetchUserList",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_USER, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch user list. Please try again later.",
      });
    }
  }
);

export const fetchUserRoleOptions = createAsyncThunk(
  "data/fetchUserRoleOptions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(USER_ROLE_OPTIONS);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch role options. Please try again later.",
      });
    }
  }
);

export const fetchProfile = createAsyncThunk(
  "data/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(GET_PROFILE);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch profile. Please try again later.",
      });
    }
  }
);

export const updateProfile = createAsyncThunk(
  "data/updateProfile",
  async (/** @type {FormData} */ formData, { rejectWithValue }) => {
    try {
      const response = await Api.POSTDATA(UPDATE_PROFILE, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Profile update failed. Please try again later.",
      });
    }
  }
);

export const fetchProjectDetails = createAsyncThunk(
  "data/fetchProjectDetails",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(GET_PROJECT_DETAILS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch project details. Please try again later.",
      });
    }
  }
);

export const fetchProjectActivityLogs = createAsyncThunk(
  "data/fetchProjectActivityLogs",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(PROJECT_ACTIVITY_LOGS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch project activity logs. Please try again later.",
      });
    }
  }
);

export const fetchClientProjects = createAsyncThunk(
  "data/fetchClientProjects",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_PROJECTS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch project list. Please try again later.",
      });
    }
  }
);

export const addClientProject = createAsyncThunk(
  "data/addClientProject",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(ADD_PROJECT, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save project. Please try again later.",
      });
    }
  }
);

export const updateClientProject = createAsyncThunk(
  "data/updateClientProject",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(UPDATE_PROJECT, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to update project. Please try again later.",
      });
    }
  }
);

export const deleteClientProject = createAsyncThunk(
  "data/deleteClientProject",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_PROJECT}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete project. Please try again later.",
      });
    }
  }
);

export const fetchProjectChannels = createAsyncThunk(
  "data/fetchProjectChannels",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(PROJECT_CHANNELS);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch channels. Please try again later.",
      });
    }
  }
);

export const fetchReportBlocks = createAsyncThunk(
  "data/fetchReportBlocks",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(REPORT_BLOCKS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch report content. Please try again later.",
      });
    }
  }
);

export const saveReportBlock = createAsyncThunk(
  "data/saveReportBlock",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_REPORT_BLOCK, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save report content. Please try again later.",
      });
    }
  }
);

export const fetchReportTableRows = createAsyncThunk(
  "data/fetchReportTableRows",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(REPORT_TABLE_ROWS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch report rows. Please try again later.",
      });
    }
  }
);

export const saveReportTableRow = createAsyncThunk(
  "data/saveReportTableRow",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_REPORT_TABLE_ROW, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save report row. Please try again later.",
      });
    }
  }
);

export const deleteReportTableRow = createAsyncThunk(
  "data/deleteReportTableRow",
  async (id, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_REPORT_TABLE_ROW}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete report row. Please try again later.",
      });
    }
  }
);

export const fetchChannelList = createAsyncThunk(
  "data/fetchChannelList",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_CHANNELS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch channels. Please try again later.",
      });
    }
  }
);

export const saveChannelData = createAsyncThunk(
  "data/saveChannelData",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_CHANNEL, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save channel. Please try again later.",
      });
    }
  }
);

export const deleteChannelData = createAsyncThunk(
  "data/deleteChannelData",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_CHANNEL}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete channel. Please try again later.",
      });
    }
  }
);

export const fetchSegmentList = createAsyncThunk(
  "data/fetchSegmentList",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_SEGMENTS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch segments. Please try again later.",
      });
    }
  }
);

export const saveSegmentData = createAsyncThunk(
  "data/saveSegmentData",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_SEGMENT, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save segment. Please try again later.",
      });
    }
  }
);

export const deleteSegmentData = createAsyncThunk(
  "data/deleteSegmentData",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_SEGMENT}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete segment. Please try again later.",
      });
    }
  }
);

export const fetchClientTargets = createAsyncThunk(
  "data/fetchClientTargets",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_CLIENT_TARGETS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch client targets. Please try again later.",
      });
    }
  }
);

export const saveClientTargets = createAsyncThunk(
  "data/saveClientTargets",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_CLIENT_TARGETS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save client targets. Please try again later.",
      });
    }
  }
);

export const fetchActivityMetadata = createAsyncThunk(
  "data/fetchActivityMetadata",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(ACTIVITY_METADATA);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch activity metadata. Please try again later.",
      });
    }
  }
);

export const fetchActivities = createAsyncThunk(
  "data/fetchActivities",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_ACTIVITIES, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch activities. Please try again later.",
      });
    }
  }
);

export const fetchLeads = createAsyncThunk(
  "data/fetchLeads",
  async (_, { rejectWithValue }) => {
    try {
      const response = await Api.GET(LIST_LEADS);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch leads. Please try again later.",
      });
    }
  }
);

export const fetchTasks = createAsyncThunk(
  "data/fetchTasks",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_TASKS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch tasks. Please try again later.",
      });
    }
  }
);

export const fetchActivityDetails = createAsyncThunk(
  "data/fetchActivityDetails",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await Api.GET(`${GET_ACTIVITY}/${id}`);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch activity details. Please try again later.",
      });
    }
  }
);

export const addActivity = createAsyncThunk(
  "data/addActivity",
  async (data, { rejectWithValue }) => {
    try {
      const response = data instanceof FormData
        ? await Api.POSTDATA(ADD_ACTIVITY, data)
        : await Api.POST(ADD_ACTIVITY, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save activity. Please try again later.",
      });
    }
  }
);

export const addActivityHistoryLog = createAsyncThunk(
  "data/addActivityHistoryLog",
  async (data, { rejectWithValue }) => {
    try {
      const response = data instanceof FormData
        ? await Api.POSTDATA(ADD_ACTIVITY_HISTORY_LOG, data)
        : await Api.POST(ADD_ACTIVITY_HISTORY_LOG, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to save activity history. Please try again later.",
      });
    }
  }
);

export const updateActivity = createAsyncThunk(
  "data/updateActivity",
  async (data, { rejectWithValue }) => {
    try {
      const response = data instanceof FormData
        ? await Api.POSTDATA(UPDATE_ACTIVITY, data)
        : await Api.POST(UPDATE_ACTIVITY, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to update activity. Please try again later.",
      });
    }
  }
);

export const deleteActivity = createAsyncThunk(
  "data/deleteActivity",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_ACTIVITY}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete activity. Please try again later.",
      });
    }
  }
);

export const importActivities = createAsyncThunk(
  "data/importActivities",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POSTDATA(IMPORT_ACTIVITIES, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to import activities. Please try again later.",
      });
    }
  }
);

export const fetchReportedUsers = createAsyncThunk(
  "data/fetchReportedUsers",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_REPORTED_USERS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch reported user list. Please try again later.",
      });
    }
  }
);

export const fetchBannedUsers = createAsyncThunk(
  "data/fetchBannedUsers",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(LIST_BANNED_USERS, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch banned user list. Please try again later.",
      });
    }
  }
);

export const setReportStatus = createAsyncThunk(
  "data/setReportStatus",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SET_REPORT_STATUS, formData);
      console.log("Report status response:", response);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Set status failed. Please try again later.",
      });
    }
  }
);
export const unBanUser = createAsyncThunk(
  "data/unBanUser",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(UNBAN_USER, formData);
      console.log("Unban user response:", response);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Unban user failed. Please try again later.",
      });
    }
  }
);









// Fetch menus
export const fetchMenus = createAsyncThunk(
  "data/fetchMenus",
  async (arg, thunkAPI) => {
    try {
      const response = await Api.GET(FETCH_MENUS);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue({
        message:
          error.response?.message ||
          "Failed to fetch menu data. Please try again later.",
      });
    }
  }
);
export const getMenuDetails = createAsyncThunk(
  "data/getMenuDetails",
  async ({link}, { rejectWithValue }) => {
    try {
      const response = await Api.POST(GET_MENU_DETAILS, {link});
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to get menu details. Please try again later.",
      });
    }
  }
);

export const detailUser = createAsyncThunk(
  "data/detailUser",
  async ({id}, { rejectWithValue }) => {
    try {
      const response = await Api.GET(`${GET_USER}/${id}`);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch adimn data. Please try again later.",
      });
    }
  }
);
// Delete user data
export const deleteUserData = createAsyncThunk(
  "data/deleteUserData",
  async (/** @type {{ id: string }} */ { id }, { rejectWithValue }) => {
    try {
      const response = await Api.DELETE(`${DELETE_USER}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete role data. Please try again later.",
      });
    }
  }
);

// import { useSelector } from 'react-redux';

// import { getServerSession } from "next-auth";
// import { authOptions } from "@/utils/auth-options";
// const session = await getServerSession(authOptions);
// const token =
//   typeof localStorage !== "undefined"
//     ? localStorage.getItem("web-auth-token")
//     : null;
// export const saveProjectFiles = createAsyncThunk(
//   "data/saveProjectFiles",
//   async (userData, { rejectWithValue }) => {
//     try {
//       const response = await Api.POST(SAVE_PROJECT_FILE, userData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       return response.data;
//     } catch (error) {
//       return rejectWithValue({
//         message:
//           error.response?.data?.message ||
//           "Failed to save project files. Please try again later.",
//       });
//     }
//   }
// );


// Fetch role data
export const forgotPassword = createAsyncThunk(
  "data/fetchRoleData",
  async (data, { rejectWithValue }) => {
    try {
      const response = await Api.POST(FORGOT_PASSWORD, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to send chnage password otp. Please try again later.",
      });
    }
  }
);
/*
export const fetchRoleData = createAsyncThunk(
  "data/fetchRoleData",
  async (data, { rejectWithValue }) => {
    try {
      // const token = useSelector((state) => state.auth.token);
      // console.log('token', token);
      const response = await Api.POST(GET_ROLE_LIST, data);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch role data. Please try again later.",
      });
    }
  }
);

// Create / Update role data
export const saveRoleData = createAsyncThunk(
  "data/saveRoleData",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(SAVE_ROLE_DATA, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Role save failed. Please try again later.",
      });
    }
  }
);
// Fetch role details
export const deatilsRoleData = createAsyncThunk(
  "data/deatilsRoleData",
  async (slug, { rejectWithValue }) => {
    try {
      const response = await Api.POST(GET_ROLE_DETAILS, { slug });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch role data. Please try again later.",
      });
    }
  }
);
// Fetch role details
export const fetchRolePermissions = createAsyncThunk(
  "data/fetchRolePermissions",
  async (roleId, { rejectWithValue }) => {
    try {
      const response = await Api.POST(FETCH_ROLE_PERMISSIONS, { roleId });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to fetch role permissions. Please try again later.",
      });
    }
  }
);
// Update role data
export const updateRoleData = createAsyncThunk(
  "data/updateRoleData",
  async ({ roleId, roleData }, { rejectWithValue }) => {
    try {
      const response = await Api.PUTDATA(
        `${GET_ROLE_DETAILS}/${roleId}`,
        roleData
      );
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to update role data. Please try again later.",
      });
    }
  }
);
// Update role status
export const updateRoleStatus = createAsyncThunk(
  "data/updateRoleStatus",
  async (roleData, { rejectWithValue }) => {
    try {
      const response = await Api.POST(`${UPDATE_ROLE_STATUS}`, roleData);
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to update role status. Please try again later.",
      });
    }
  }
);
// Delete role data
export const deleteRoleData = createAsyncThunk(
  "data/deleteRoleData",
  async ({ roleSlug }, { rejectWithValue }) => {
    try {
      const response = await Api.POST(`${DELETE_ROLE}`, {roleSlug});
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to delete role data. Please try again later.",
      });
    }
  }
);


// Fetch menu permissions details
export const fetchMenuPermissions = createAsyncThunk(
  "data/fetchMenuPermissions",
  async ({ rejectWithValue }) => {
    try {
      const response = await Api.GET(FETCH_MENU_PERMISSIONS);
      return response;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.message ||
          "Failed to fetch menu groups data. Please try again later.",
      });
    }
  }
);

// Update role permissions
export const updateRolePermissions = createAsyncThunk(
  "data/updateRolePermissions",
  async ({ roleId, rolePermissions }, { rejectWithValue }) => {
    try {
      const response = await Api.POST(
        UPDATE_ROLE_PERMISSIONS,
        { roleId, rolePermissions }
      );
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message:
          error.response?.data?.message ||
          "Failed to update role permissions. Please try again later.",
      });
    }
  }
);
*/
// Create a slice
const dataSlice = createSlice({
  name: "data",
  initialState: {
    // roles: [],
    users : [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Role Data
      /*.addCase(fetchRoleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRoleData.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(fetchRoleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Create Role Data
      .addCase(saveRoleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveRoleData.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(saveRoleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Details Role Data
      .addCase(deatilsRoleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deatilsRoleData.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(deatilsRoleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Fetch Role Permissions
      .addCase(fetchRolePermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRolePermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.role = action.payload;
      })
      .addCase(fetchRolePermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Update Role Data
      .addCase(updateRoleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRoleData.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(updateRoleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Delete Role Data
      .addCase(deleteRoleData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRoleData.fulfilled, (state, action) => {
        state.loading = false;
        state.roles = action.payload;
      })
      .addCase(deleteRoleData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Fetch Menu Permissions
      .addCase(fetchMenuPermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMenuPermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.role = action.payload;
      })
      .addCase(fetchMenuPermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      })
      // Update Role Permissions
      .addCase(updateRolePermissions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRolePermissions.fulfilled, (state, action) => {
        state.loading = false;
        state.role = action.payload;
      })
      .addCase(updateRolePermissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || action.error.message;
      }) */
  },
});

// Export the reducer
export default dataSlice.reducer;
