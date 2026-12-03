This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Authentication

The login and signup pages call the Next.js auth routes, which forward requests to
`http://localhost:8000/api/login` and `/api/signup`. Set `API_BASE_URL` on the
Next.js server when the backend is hosted somewhere else.

The returned Supabase session is stored in a server-set, `HttpOnly`, `SameSite=Lax`
cookie; tokens are not exposed to browser JavaScript. The cookie expires according
to `expires_at`, `expires_in`, or the access token's `exp` claim. On app startup,
the shared auth provider verifies the cookie through the backend's `/api/me`
endpoint. A 401 clears the cookie and returns the UI to the logged-out state.
The provider also updates the navbar and logs the user out when the access-token
expiry is reached.

The backend contract does not currently include a refresh-token or sign-out
endpoint, and no Supabase project URL/key is configured here. Therefore, expired
access tokens require the user to log in again, and logout clears the local cookie
without revoking the refresh token at Supabase. Add a server-side refresh/sign-out
endpoint or provide server-only Supabase configuration to support those flows.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
