# E-Commerce Admin Dashboard

A modern, responsive admin panel for managing an e-commerce platform — users, products, transactions, content, support chats and more — built on React 19 and Vite.

## Features

| Area | Description |
| --- | --- |
| **Overview** | Key metrics and charts at a glance |
| **Users** | Browse and manage customer accounts |
| **Products** | Create, edit and organise the product catalogue (rich-text descriptions) |
| **Transactions** | Track and review orders and payments |
| **Categories & Banners** | Manage storefront categories and promotional banners |
| **Tutorials** | Publish and maintain tutorial content |
| **Notifications** | Send and review notifications |
| **Chats** | Real-time customer support chat via Socket.IO |
| **Reports & Feedback** | Handle user reports and feedback |
| **Settings** | Platform-wide configuration |
| **Admins** | Admin account management (Super Admin only) |
| **Profile** | Update your own profile and credentials |

Authentication includes login and password recovery, with role-based access for `ADMIN` and `SUPER_ADMIN`.

## Tech Stack

- **React 19** + **React Router 7**
- **Vite 8** — dev server and build tooling
- **Tailwind CSS 4** — styling
- **TanStack Query** — server-state management and caching
- **Axios** — HTTP client
- **Recharts** — data visualisation
- **Socket.IO Client** — real-time chat
- **Jodit** — rich-text editor
- **Lucide React** and **React Hot Toast** — icons and notifications

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- npm
- A running backend API

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Start the dev server
npm run dev
```

The app runs at **http://127.0.0.1:5173**.

### Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the backend API | `https://your-backend.com/api/v1` |

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally (port 4173) |

## Project Structure

```
src/
├── components/   # Shared layout and UI components
├── lib/          # API client, auth context, custom hooks
├── pages/        # Route-level pages (Overview, Products, Orders, ...)
├── App.jsx       # Routes
├── main.jsx      # Entry point
└── index.css     # Tailwind entry and global styles
```

## Deployment (Netlify)

The repository ships with a `netlify.toml` that sets the build command, publish directory and SPA redirect.

1. Connect the repository to Netlify.
2. Use build command `npm run build` and publish directory `dist` (already configured).
3. Add the `VITE_API_URL` environment variable under **Site settings → Environment variables**.
4. Redeploy.

> **Note:** The backend's CORS configuration must allow your Netlify site URL.

## Access

Sign in with an `ADMIN` or `SUPER_ADMIN` account. If you don't have one, create it with the backend's seed script:

```bash
npm run seed   # run in the backend project
```
