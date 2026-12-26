const defaultApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4002/api/v1/";

function getApiUrl() {
  if (typeof window !== "undefined" && window.location) {
    try {
      const parsed = new URL(defaultApiUrl);
      if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
        parsed.hostname = window.location.hostname;
        return parsed.toString();
      }
    } catch {
      // ignore
    }
  }
  return defaultApiUrl;
}

export const API_URL = getApiUrl();

export const FORGOT_PASSWORD = `${API_URL}forgot-password`;
export const CHANGE_PASSWORD = `${API_URL}change-password`;

export const GET_ROLE_LIST = `${API_URL}role/list`;
export const SAVE_ROLE_DATA = `${API_URL}role/save`;
export const GET_ROLE_DETAILS = `${API_URL}role/details`;
export const UPDATE_ROLE_STATUS = `${API_URL}role/status`;
export const DELETE_ROLE = `${API_URL}role/delete`;

export const ALTER_USER = `${API_URL}user/alter-user`;
export const LIST_USER = `${API_URL}user/list-user`;
export const GET_USER = `${API_URL}user/get-user`;
export const GET_PROFILE = `${API_URL}user/profile`;
export const UPDATE_PROFILE = `${API_URL}user/profile`;
export const DELETE_USER = `${API_URL}user/delete-user`;
export const USER_ROLE_OPTIONS = `${API_URL}user/role-options`;
export const LIST_PROJECTS = `${API_URL}project/list-project`;
export const GET_PROJECT_DETAILS = `${API_URL}project/get-project-details`;
export const PROJECT_ACTIVITY_LOGS = `${API_URL}project/activity-logs`;
export const ADD_PROJECT = `${API_URL}project/add-project`;
export const UPDATE_PROJECT = `${API_URL}project/update-project`;
export const DELETE_PROJECT = `${API_URL}project/delete-project`;
export const PROJECT_CHANNELS = `${API_URL}project/channels`;
export const REPORT_BLOCKS = `${API_URL}project/report-blocks`;
export const SAVE_REPORT_BLOCK = `${API_URL}project/save-report-block`;
export const REPORT_TABLE_ROWS = `${API_URL}project/report-table-rows`;
export const SAVE_REPORT_TABLE_ROW = `${API_URL}project/save-report-table-row`;
export const DELETE_REPORT_TABLE_ROW = `${API_URL}project/delete-report-table-row`;
export const LIST_CHANNELS = `${API_URL}project/list-channels`;
export const SAVE_CHANNEL = `${API_URL}project/save-channel`;
export const DELETE_CHANNEL = `${API_URL}project/delete-channel`;
export const LIST_SEGMENTS = `${API_URL}project/list-segments`;
export const SAVE_SEGMENT = `${API_URL}project/save-segment`;
export const DELETE_SEGMENT = `${API_URL}project/delete-segment`;
export const LIST_CLIENT_TARGETS = `${API_URL}client-target/list-target`;
export const SAVE_CLIENT_TARGETS = `${API_URL}client-target/save-target`;
export const ACTIVITY_METADATA = `${API_URL}activity/metadata`;
export const LIST_ACTIVITIES = `${API_URL}activity/list-activity`;
export const LIST_LEADS = `${API_URL}activity/list-leads`;
export const LIST_TASKS = `${API_URL}activity/list-tasks`;
export const GET_ACTIVITY = `${API_URL}activity/get-activity`;
export const ADD_ACTIVITY = `${API_URL}activity/add-activity`;
export const ADD_ACTIVITY_HISTORY_LOG = `${API_URL}activity/add-history-log`;
export const UPDATE_ACTIVITY = `${API_URL}activity/update-activity`;
export const DELETE_ACTIVITY = `${API_URL}activity/delete-activity`;
export const IMPORT_ACTIVITIES = `${API_URL}activity/import-activities`;
export const FETCH_MENUS = `${API_URL}auth/fetch-menus`;
export const GET_MENU_DETAILS = `${API_URL}get-menu-details`;
export const SOCIAL_SETTINGS = `${API_URL}settings/socials`;
export const SITE_SETTINGS = `${API_URL}settings/site-settings`;
export const COUNTER_SETTINGS = `${API_URL}settings/counters`;

export const LIST_REPORTED_USERS = `${API_URL}user/list-reported-users`;
export const SET_REPORT_STATUS = `${API_URL}user/set-report-status`;
export const LIST_BANNED_USERS = `${API_URL}user/list-banned-users`;
export const UNBAN_USER = `${API_URL}user/unban-user`;


export const FETCH_MENU_PERMISSIONS = `${API_URL}role/menu-permissions`;
export const FETCH_ROLE_PERMISSIONS = `${API_URL}role/permissions`;
export const UPDATE_ROLE_PERMISSIONS = `${API_URL}role/permissions`;

export const PAGES = `${API_URL}pages`;
export const LOCATIONS = `${API_URL}locations`;
export const SERVICES = `${API_URL}services`;
export const TESTIMONIALS = `${API_URL}testimonials`;
export const CUSTOM_FIELDS = `${API_URL}custom-fields`;
export const CUSTOM_FIELD_GROUPS = `${API_URL}custom-field-groups`;
export const CONTACT_COMMUNICATIONS = `${API_URL}contact/communications`;
export const FRONTEND_MENUS = `${API_URL}frontend-menus`;
