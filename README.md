# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Authentication

Authentication uses Better Auth with the existing MongoDB database. Configure
`MONGODB_URI`, `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL` in both the frontend
and backend `.env` files with the same values. Google sign-in is enabled when
`GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are also configured.

Run the frontend with `npm run dev`. Run the API server from
`caterpro-backend-server` with `npm run dev`.

All self-registered accounts receive the Customer role. A signed-in customer
can submit a manager application at registration; an administrator must approve
it before manager access is granted. To create the initial administrator,
register the intended account, then run this operator-only command from the
backend folder:

```bash
npm run admin:promote -- admin@example.com
```

MongoDB does not use Better Auth's SQL migration command. The MongoDB adapter
creates its collections and required indexes automatically; `npx auth migrate`
is only applicable to Better Auth's built-in SQL/Kysely adapter.
