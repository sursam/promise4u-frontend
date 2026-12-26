import { jwtDecode } from 'jwt-decode';
export const can = (accessPermissions = [], accessToken = '') => {
  const userInfo: any = accessToken ? jwtDecode(accessToken) : null;
  // const permissions = userInfo && userInfo.permissions ? userInfo.permissions : [];

  // return (userInfo?.roleSlug == "super-admin" || (permissions.length && permissions.filter(x => accessPermissions.includes(x)).length));

  return true;
}