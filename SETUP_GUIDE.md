# Mid-AI Project Setup Guide

## ✅ Changes Implemented

### 1. **Clerk Authentication Integration**

#### Backend Changes
- **File**: [server.js](server.js)
  - ✅ Added Clerk Express middleware imports
  - ✅ Applied `clerkAuthMiddleware` globally (optional auth)
  - ✅ Created example endpoints:
    - `POST /api/upload` - Optional auth (public, but validates if token present)
    - `GET /api/user/profile` - Protected endpoint (requires authentication)
    - `GET /api/health` - Health check

#### Auth Module
- **File**: [api/auth.js](api/auth.js)
  - ✅ Replaced manual token management with Clerk
  - ✅ Exports: `clerkAuthMiddleware`, `clerkRequireAuthMiddleware`, `getUserFromRequest()`, `isAuthenticated()`, `getClerkUser()`

---

### 2. **Environment Configuration**

#### Backend
- **File**: [.env.example](.env.example)
  ```env
  PORT=5000
  NODE_ENV=development
  CLERK_SECRET_KEY=your_clerk_secret_key_here
  CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
  GEMINI_API_KEY=your_gemini_api_key_here
  ```
  - Copy to `.env` and fill in real values

#### Frontend
- **File**: [app/.env.example](app/.env.example)
  ```env
  VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here
  ```
  - Copy to `app/.env` and fill in real values

#### Vite Config
- **File**: [vite.config.js](vite.config.js)
  - ✅ Added `define` section to expose `CLERK_PUBLISHABLE_KEY` to client

---

### 3. **ShadCN/UI Setup**

#### CSS Configuration
- **File**: [app/src/styles/index.css](app/src/styles/index.css)
  - ✅ Updated with Tailwind directives: `@tailwind base`, `@tailwind components`, `@tailwind utilities`
  - ✅ Added CSS variables for shadcn/ui (Radix Nova style)
  - ✅ Dark mode support included

#### Available CSS Variables
- `--background`, `--foreground`
- `--card`, `--muted`, `--accent`, `--destructive`
- `--border`, `--input`, `--ring`, `--radius`

#### Components Structure
- **File**: [app/components.json](app/components.json) *(already configured)*
  - Style: `radix-nova`
  - UI Library: `lucide` for icons
  - Aliases configured for imports

---

### 4. **Header & Footer Components**

#### Header Component
- **File**: [app/src/components/Header.jsx](app/src/components/Header.jsx)
  - ✅ Uses Clerk's `useAuth()` and `useUser()` hooks
  - ✅ Displays user profile or sign-in/sign-up buttons
  - ✅ Responsive design with navigation
  - ✅ Sticky positioning

#### Footer Component
- **File**: [app/src/components/Footer.jsx](app/src/components/Footer.jsx)
  - ✅ Multi-column layout (Product, Company, Legal)
  - ✅ Responsive grid (1 col mobile, 4 col desktop)
  - ✅ Dark theme with link hover effects

#### Component Exports
- **File**: [app/src/components/index.js](app/src/components/index.js)
  - ✅ Centralized exports for easy importing

---

### 5. **App Component Setup**

#### Updated App.jsx
- **File**: [app/src/App.jsx](app/src/App.jsx)
  - ✅ Wrapped with `ClerkProvider` (at root level)
  - ✅ Imported `Header` and `Footer` components
  - ✅ Refactored content into `AppContent()` function
  - ✅ Reads `VITE_CLERK_PUBLISHABLE_KEY` from `import.meta.env`
  - ✅ Layout structure:
    ```
    <ClerkProvider>
      <Header />
      <main>AppContent</main>
      <Footer />
    </ClerkProvider>
    ```

---

## 📋 Checklist - Next Steps

### Required Actions:
- [ ] 1. **Get Clerk API Keys**
  - Visit [clerk.com](https://dashboard.clerk.com)
  - Create a new application
  - Copy `CLERK_SECRET_KEY` and `CLERK_PUBLISHABLE_KEY`

- [ ] 2. **Setup Environment Files**
  - Root: Copy `.env.example` → `.env`
  - App: Copy `app/.env.example` → `app/.env`
  - Fill in Clerk and Gemini keys

- [ ] 3. **Install Dependencies** (if not already done)
  ```bash
  bun install
  ```

- [ ] 4. **Start Development**
  ```bash
  bun run dev
  ```

### Optional Enhancements:
- [ ] Add user profile page protected by Clerk
- [ ] Create additional shadcn/ui components (Button, Card, Dialog, etc.)
- [ ] Add API request helpers with Clerk token
- [ ] Setup database integration for user data
- [ ] Add sign-out endpoint

---

## 🔌 Integration Examples

### Protected API Route
```javascript
// server.js
app.get("/api/protected-route", clerkRequireAuthMiddleware, (req, res) => {
  const user = getUserFromRequest(req);
  res.json({ message: "Authenticated!", user });
});
```

### Optional Auth Route
```javascript
app.post("/api/maybe-auth", clerkAuthMiddleware, (req, res) => {
  const user = getUserFromRequest(req);
  if (user) {
    res.json({ message: "Logged in", user });
  } else {
    res.json({ message: "Anonymous access" });
  }
});
```

### Frontend - Using Clerk Hooks
```javascript
import { useAuth, useUser } from "@clerk/clerk-react";

export function MyComponent() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  
  return (
    <div>
      {isSignedIn ? (
        <p>Welcome, {user?.firstName}!</p>
      ) : (
        <p>Please sign in</p>
      )}
    </div>
  );
}
```

---

## 📁 Updated File Structure
```
mid-ai/
├── .env.example              ✅ NEW
├── server.js                 ✅ UPDATED
├── vite.config.js            ✅ UPDATED
├── api/
│   └── auth.js              ✅ UPDATED (Clerk-based)
└── app/
    ├── .env.example         ✅ NEW
    ├── src/
    │   ├── App.jsx          ✅ UPDATED (ClerkProvider)
    │   ├── components/      ✅ NEW
    │   │   ├── Header.jsx   ✅ NEW
    │   │   ├── Footer.jsx   ✅ NEW
    │   │   └── index.js     ✅ NEW
    │   └── styles/
    │       └── index.css    ✅ UPDATED (shadcn CSS vars)
```

---

## 🛠️ Troubleshooting

### Issue: Clerk middleware not working
- Ensure `CLERK_SECRET_KEY` is set in `.env`
- Restart dev server after env changes

### Issue: Environment variables not showing up
- For Vite client: variables must start with `VITE_`
- Use `import.meta.env.VITE_*` in App.jsx

### Issue: ShadCN styles not applying
- Make sure `@tailwind` directives are in `index.css`
- Tailwind should be processing CSS correctly
- Check that `tailwindcss` plugin is active in vite.config.js

---

## 📚 Useful Resources
- [Clerk Documentation](https://clerk.com/docs)
- [ShadCN/UI Components](https://ui.shadcn.com)
- [Tailwind CSS](https://tailwindcss.com)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
