import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type User = {
  id: string;
  email: string;
  name?: string;
  picture?: string;
  given_name?: string;
};

type AuthContextValue = {
  user: User | null;
  isPending: boolean;
  logout: () => Promise<void>;
  refetch: () => Promise<void>;
};

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isPending, setIsPending] = useState(true);

  const refetch = useCallback(async () => {
    try {
      console.log("📡 Fetching user data from:", `${API_BASE_URL}/api/users/me`);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      try {
        const res = await fetch(`${API_BASE_URL}/api/users/me`, {
          credentials: "include",
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          console.log("✅ User data received:", data);
          setUser(data);
        } else {
          console.log("⚠️ User not authenticated (status:", res.status + ")");
          setUser(null);
        }
      } catch (err) {
        clearTimeout(timeoutId);
        if (err instanceof Error && err.name === "AbortError") {
          console.warn("⏱️ User fetch timed out - assuming not authenticated");
        } else {
          console.warn("❌ Failed to fetch user:", err);
        }
        setUser(null);
      }
    } catch (err) {
      console.error("❌ Auth refetch error:", err);
      setUser(null);
    } finally {
      setIsPending(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    try {
      console.log("📤 Logging out...");
      await fetch(`${API_BASE_URL}/api/logout`, {
        method: "POST",
        credentials: "include",
      });
      console.log("✅ Logout successful");
    } catch (err) {
      console.error("❌ Logout error:", err);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isPending, logout, refetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
