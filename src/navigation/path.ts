export function managePath(path: string) {
  if (!path.startsWith('/') || path.startsWith('//') || path === '/manage' ||
      path.startsWith('/manage/') || path.startsWith('/manage?') || path.startsWith('/manage#')) return path;
  return `/manage${path}`;
}

export function localManagePath(path: string) {
  const normalized = path.replace(/\/+$/, '') || '/';
  return normalized === '/manage' ? '/' : normalized.startsWith('/manage/') ? normalized.slice('/manage'.length) : normalized;
}
