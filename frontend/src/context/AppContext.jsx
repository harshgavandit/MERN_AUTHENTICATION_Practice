import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

// Avoid circular dependency (main.jsx -> AppContext -> main.jsx) by defining
// the server URL here directly from the Vite env.
const serverUrl = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: serverUrl,
  withCredentials: true,
});

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  const fetchUser = async () => {
    try {
      const { data } = await api.get(`/api/v1/me`);
      setUser(data.user);
      setIsAuth(true);
    } catch (error) {
      setUser(null);
      setIsAuth(false);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      const { data } = await api.post(`/api/v1/logout`);
      toast.success(data.message);
      setUser(null);
      setIsAuth(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Logout failed. Please try again.');
    }
  };


useEffect(()=>{
    fetchUser();
},[]);

return (
<AppContext.Provider value={{user,setUser,isAuth,setIsAuth,loading,logout,fetchUser}}>
    {children}
</AppContext.Provider>
);
};

export const AppData = ()=>{
    const context = useContext(AppContext);

    if(!context)
        throw new Error("useAppData must be used within AppProvider");
    return context;
};