import { useEffect, useState } from "react";
import { useAuth, useUser } from "@clerk/clerk-react";
import classnames from "classnames";

export default function Header() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 font-bold text-xl text-neutral-900">
            mid-ai
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <a href="/" className="text-neutral-700 hover:text-neutral-900 transition">
              Home
            </a>
            <a href="/docs" className="text-neutral-700 hover:text-neutral-900 transition">
              Docs
            </a>
          </nav>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <div className="flex items-center space-x-3">
                <img
                  src={user?.profileImageUrl}
                  alt="Profile"
                  className="h-8 w-8 rounded-full"
                />
                <span className="text-sm text-neutral-700">{user?.firstName}</span>
                <a href="/auth/signout" className="text-sm px-3 py-2 rounded-md text-neutral-900 hover:bg-neutral-100">
                  Sign Out
                </a>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <a
                  href="/auth/signin"
                  className="text-sm px-3 py-2 rounded-md text-neutral-900 hover:bg-neutral-100"
                >
                  Sign In
                </a>
                <a
                  href="/auth/signup"
                  className="text-sm px-3 py-2 rounded-md bg-neutral-900 text-white hover:bg-neutral-800"
                >
                  Sign Up
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
