"use client";

import type React from "react";
import { createContext, useContext, useState, useEffect } from "react";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  userType: "customer" | "coiffeur";
  avatar?: string;
  salon?: string;
  rating?: number;
  totalEarnings?: number;
  totalClients?: number;
  todayAppointments?: number;
  weeklyGrowth?: number;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (
    email: string,
    password: string,
    userType: "customer" | "coiffeur",
  ) => Promise<void>;
  signup: (userData: Omit<User, "id"> & { password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data on mount
    const storedUser = localStorage.getItem("salonbook_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        localStorage.removeItem("salonbook_user");
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (
    email: string,
    password: string,
    userType: "customer" | "coiffeur",
  ) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock user data based on type
      const mockUser: User =
        userType === "coiffeur"
          ? {
              id: "1",
              firstName: "Sarah",
              lastName: "Johnson",
              email,
              userType: "coiffeur",
              avatar: "/sarah-stylist.png",
              salon: "Elegant Cuts",
              rating: 4.9,
              totalEarnings: 28500,
              totalClients: 342,
              todayAppointments: 4,
              weeklyGrowth: 12.5,
            }
          : {
              id: "2",
              firstName: "Emma",
              lastName: "Wilson",
              email,
              userType: "customer",
              avatar: "/emma-client.png",
            };

      setUser(mockUser);
      localStorage.setItem("salonbook_user", JSON.stringify(mockUser));
    } catch (error) {
      throw new Error("Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Omit<User, "id"> & { password: string }) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newUser: User = {
        id: Date.now().toString(),
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        userType: userData.userType,
        avatar: userData.avatar,
        salon: userData.salon,
        rating: userData.userType === "coiffeur" ? 5.0 : undefined,
        totalEarnings: userData.userType === "coiffeur" ? 0 : undefined,
        totalClients: userData.userType === "coiffeur" ? 0 : undefined,
        todayAppointments: userData.userType === "coiffeur" ? 0 : undefined,
        weeklyGrowth: userData.userType === "coiffeur" ? 0 : undefined,
      };

      setUser(newUser);
      localStorage.setItem("salonbook_user", JSON.stringify(newUser));
    } catch (error) {
      throw new Error("Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("salonbook_user");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
