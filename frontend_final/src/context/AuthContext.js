import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const API_BASE_URL = "http://127.0.0.1:8000";

export const AuthProvider = ({ children }) => {
const [user, setUser] = useState(null);
const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  setUser(null);
};
  // ✅ REGISTER
  const register = async (formData) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/auth/register`,
        formData
      );

      return { success: true, ...res.data };

    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || "Register failed",
      };
    }
  };
  useEffect(() => {
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    setUser(JSON.parse(storedUser));
  }
}, []);
  // ✅ LOGIN (FIXED)
  const login = async (data) => {
    try {
      const res = await axios.post(
        `${API_BASE_URL}/auth/login`,
        data
      );

      // ✅ store token
      localStorage.setItem("token", res.data.token);

      // ✅ store user (VERY IMPORTANT)
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setUser(res.data.user);

      // ✅ RETURN DIRECT DATA (NOT nested)
      return res.data;

    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.detail || "Login failed",
      };
    }
  };

  return (
    <AuthContext.Provider value={{ register, login, logout, user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};