//UserProvider.jsx

// UserProvider.jsx
import { useContext, useState, useEffect } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  // Requirement 11: role is essential for conditional UI [cite: 157]
  const initialUser = {
    isLoggedIn: false,
    email: '',
    role: '', // Added to track USER vs ADMIN
  };

  const API_URL = import.meta.env.VITE_API_URL || "";
  const [user, setUser] = useState(initialUser);

  // Persistence: Check localStorage on app load
  useEffect(() => {
    const savedSession = localStorage.getItem("session");
    if (savedSession) {
      setUser(JSON.parse(savedSession));
    }
  }, []);

  /**
   * Requirement 6: User-Password authentication [cite: 152]
   */
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include" // Important for HTTP-only cookies
      });

      if (response.ok) {
        const data = await response.json();
        
        // Update state with role from backend [cite: 63]
        const newUser = { 
          isLoggedIn: true, 
          email: email, 
          role: data.role // Expecting { role: "ADMIN" } or "USER"
        };

        setUser(newUser);
        localStorage.setItem("session", JSON.stringify(newUser));
        return true;
      }
      return false;
    } catch (error) {
      console.error("Login Error:", error);
      return false;
    }
  };

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include"
    });
    
    setUser(initialUser);
    localStorage.removeItem("session"); // Clear persistence
  };

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}