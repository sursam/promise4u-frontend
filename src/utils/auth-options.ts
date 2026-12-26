import { authenticateCredentials, fetchAccessProfile, authApiUrl, packAccessToken, unpackAccessToken } from './auth-session';
// auth.js
import Credentials from 'next-auth/providers/credentials';
import type { NextAuthOptions } from "next-auth";

function decodeJwtPayload(accessToken?: string) {
  if (!accessToken) {
    return null;
  }

  const tokenParts = accessToken.split('.');

  if (tokenParts.length !== 3) {
    return null;
  }

  const payload = tokenParts[1];

  if (!payload) {
    return null;
  }

  const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
  const paddedBase64 = base64.padEnd(base64.length + (4 - base64.length % 4) % 4, '=');
  const decodedPayload = Buffer.from(paddedBase64, 'base64').toString('utf8');

  try {
    return JSON.parse(decodedPayload);
  } catch {
    return null;
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        return authenticateCredentials(credentials?.email, credentials?.password) as any;
      },
    }),
  ],
  pages: {
    signIn: '/manage/sign-in', // Custom sign-in page path
  },
  callbacks: {
    async redirect({ url, baseUrl }) {
      const target = new URL(url, baseUrl);
      if (target.origin === new URL(baseUrl).origin &&
          (target.pathname === '/manage' || target.pathname.startsWith('/manage/'))) {
        return target.toString();
      }
      return new URL('/manage/dashboard', baseUrl).toString();
    },
    async signIn({ user }: any) {
      if (!user?.data) {
        let errorString = JSON.stringify({ message: user?.message, status: user?.status });
        // console.log(errorString);
        throw new Error(errorString);
      }
      return true
    },
    async jwt({ token, user } : any) {
      // console.log(user);
      if (user && user?.data) {
        token.accessToken = user?.data?.accessToken;
        token.id = user?.data?.id;
        token.uuid =  user?.data?.uuid;
        token.name =  user?.data?.name;
        token.isVerified =  user?.data?.status;
        token.error = null;
      }
      try {
        let accessToken = unpackAccessToken(token.accessToken);
        const payload = decodeJwtPayload(accessToken || undefined);
        if (!payload?.exp) {
          token.accessToken = null;
          token.error = "InvalidAccessToken";
          delete token.permissions;
          delete token.roles;
          delete token.roleSlug;
          return token;
        }

        const tokenIsExpired = payload.exp < Date.now() / 1000;
        // console.log(new Date(payload.exp * 1000), tokenIsExpired);
        // console.log('token ======>>>>>>', token);
        if (tokenIsExpired || payload.authVersion !== 2) {
          const refreshedToken = await refreshAccessToken(accessToken!);
          
          if (refreshedToken.error) {
            token.error = "RefreshAccessTokenError";
          } else {
            accessToken = refreshedToken.token;
            token.error = null;
          }
        }
        token.accessToken = accessToken ? packAccessToken(accessToken) : null;
      } catch {
        token.accessToken = null;
        token.error = 'InvalidAccessToken';
      }
      // Permissions are loaded from the backend in the session response only.
      delete token.permissions;
      delete token.roles;
      delete token.roleSlug;
      // console.log(token);
      return token
    },
    async session({ session, token, user } : any) {
      // console.log('token', token);
      // console.log('session, token, user', session, token, user);
      session.accessToken = unpackAccessToken(token.accessToken);
      let access = { permissions: [] as string[], roles: [] as string[], roleSlug: '' };
      if (session.accessToken && !token.error) {
        try {
          access = await fetchAccessProfile(session.accessToken);
          session.user.accessProfileUnavailable = false;
        } catch {
          // Fail closed: never grant cached or token-embedded permissions.
          session.user.accessProfileUnavailable = true;
        }
      }
      session.user.id = token.id;
      session.user.uuid = token.uuid;
      session.user.name = token.name;
      session.user.isVerified = token.isVerified;
      session.user.needToLogout = token.error === "InvalidAccessToken" || token.error === "RefreshAccessTokenError";
      session.user.permissions = access?.permissions || [];
      session.user.roles = access?.roles || [];
      session.user.roleSlug = access?.roleSlug || "";
      return session
    }
  },
  session: {
    strategy: 'jwt',
  },
};
async function refreshAccessToken(token:string) {
  try {
    const response = await fetch(authApiUrl('auth/refresh-token'), {
      headers: {
        "Content-Type": "application/json",
        'Authorization': `Bearer ${token}`
      },
      method: "POST",
      signal: AbortSignal.timeout(15000),
      cache: 'no-store',
    });

    const refreshedToken = await response.json();

    if (!response.ok) throw refreshedToken;

    if (typeof refreshedToken.token !== 'string') throw new Error('Invalid refresh response');
    return { token: refreshedToken.token, error: null }; 
  } catch (error) {
    return { token: null, error: "RefreshAccessTokenError" };
  }
}
