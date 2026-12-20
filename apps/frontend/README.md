# Coiffuerly - Professional Hair Salon Booking Platform

A modern, full-stack Next.js application for booking appointments with professional coiffeurs. Built with TypeScript, Tailwind CSS, and ShadCN UI components.

# 🚀 Features

### For Customers

- **Browse & Book**: Find and book appointments with top-rated coiffeurs
- **Dashboard**: Manage upcoming and past appointments
- **Reviews & Ratings**: Read reviews and rate your experiences
- **Responsive Design**: Seamless experience across all devices

### For Coiffeurs

- **Professional Dashboard**: Manage appointments, earnings, and client data
- **Analytics**: Track performance with interactive charts
- **Availability Management**: Set and update available time slots
- **Client Communication**: Contact clients directly through the platform

### General Features

- **Authentication**: Secure sign-in/sign-up with role-based access
- **Dark Mode**: Full dark mode support with theme persistence
- **Real-time Updates**: Live appointment status changes
- **Mobile-First**: Optimized for mobile devices
- **Accessibility**: WCAG compliant with proper ARIA labels

## 🛠 Tech Stack

- **Framework**: Next.js 15.5.3 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **Forms**: Formik + Yup validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Picker**: React DatePicker
- **State Management**: React Context API
- **Theme**: Next Themes

## 📁 Project Structure

\`\`\`
coiffuerly-app/
├── app/ # Next.js App Router
│ ├── auth/ # Authentication pages
│ ├── book/ # Booking flow
│ ├── coiffeur/ # Coiffeur dashboard
│ ├── dashboard/ # Customer dashboard
│ ├── globals.css # Global styles
│ ├── layout.tsx # Root layout
│ ├── not-found.tsx # 404 page
│ └── page.tsx # Landing page
├── components/ # Reusable UI components
│ ├── ui/ # ShadCN UI components
│ ├── auth-page.tsx # Authentication component
│ ├── booking-page.tsx # Booking flow component
│ ├── customer-dashboard.tsx
│ ├── coiffeur-dashboard.tsx
│ ├── landing-page.tsx # Landing page component
│ ├── navbar.tsx # Navigation component
│ ├── footer.tsx # Footer component
│ └── theme-provider.tsx
├── lib/ # Utilities and configurations
│ ├── auth-context.tsx # Authentication context
│ └── utils.ts # Utility functions
├── public/ # Static assets
└── README.md
\`\`\`

### Prerequisites

- Node.js 18+
- npm or yarn or pnpm

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Environment / Branch Strategy

The web app and the Flutter app follow the same branch strategy:

| Branch    | Environment | Backend GraphQL endpoint |
|-----------|-------------|--------------------------|
| `pre-main`| Pre-production | `https://coiffuerly-backend-pre-main.onrender.com/graphql` |
| `main`    | Production     | `https://coiffuerly-backend.onrender.com/graphql` |

`next.config.ts` resolves `NEXT_PUBLIC_API_URL` from the deployment branch (`RENDER_GIT_BRANCH`, `VERCEL_GIT_COMMIT_REF` or `GITHUB_REF_NAME`). You can force an environment with `NEXT_PUBLIC_APP_ENV=preprod|prod`, or override the URL locally with `NEXT_PUBLIC_API_URL` in `.env`.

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

src/
├─ app/ # Routing & layouts (Next.js)
│ ├─ layout.tsx
│ ├─ page.tsx # Landing
│ ├─ globals.css
│ ├─ auth/
│ │ ├─ layout.tsx
│ │ └─ page.tsx # Login / Register
│ ├─ dashboard/
│ │ ├─ layout.tsx
│ │ ├─ page.tsx
│ │ ├─ salons/
│ │ │ └─ page.tsx
│ │ └─ appointments/
│ │ └─ page.tsx
│ └─ api/ # (optional later)
│
├─ components/ # Reusable UI components
│ ├─ ui/ # Button, Input, Modal
│ ├─ layout/ # Navbar, Sidebar, Footer
│ └─ common/ # EmptyState, Loader, Error
│
├─ features/ # Business logic (VERY IMPORTANT)
│ ├─ auth/
│ │ ├─ auth.service.ts
│ │ ├─ auth.types.ts
│ │ └─ auth.store.ts
│ ├─ salon/
│ ├─ appointment/
│ └─ user/
│
├─ lib/ # Technical helpers
│ ├─ fetcher.ts
│ ├─ validators.ts
│ ├─ constants.ts
│ └─ env.ts
│
├─ hooks/ # Custom React hooks
│ ├─ useAuth.ts
│ ├─ useDebounce.ts
│ └─ useModal.ts
│
├─ styles/ # Optional (non-global)
│ └─ themes.css
│
├─ types/ # Global TypeScript types
│ ├─ api.ts
│ └─ common.ts
│
└─ middleware.ts # Auth / routing guard (later)

app/ → routing only
components/ → dumb UI
features/ → smart logic (API, state, AI later)
lib/ → pure helpers
