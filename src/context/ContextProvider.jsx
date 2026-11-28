import { useState, useEffect } from "react";
import { Context } from "./Context";
import { BACKEND_URL, clearSession, getAuthHeaders } from "../config";

function getStoredUser() {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    clearSession();
    return null;
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      return saved;
    }
  } catch {
    // localStorage unavailable
  }
  return "dark";
}

const ContextProvider = ({ children }) => {
  const [allUrls, setAllUrls] = useState([]);
  const [online, setOnline] = useState(false);
  const [user, setUser] = useState(getStoredUser);
  const [theme, setTheme] = useState(getInitialTheme);
  const userEmail = user?.email;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // localStorage unavailable
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    let cancelled = false;
    let retryTimer = null;

    const checkHealth = () => {
      fetch(`${BACKEND_URL}/health`)
        .then(async (response) => {
          if (!response.ok) return false;
          const data = await response.json().catch(() => null);
          return Boolean(data && data.message);
        })
        .catch(() => false)
        .then((isUp) => {
          if (cancelled) return;
          setOnline(isUp);
          if (!isUp) {
            retryTimer = setTimeout(checkHealth, 5000);
          }
        });
    };

    checkHealth();

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  useEffect(() => {
    if (!userEmail || localStorage.getItem("isLogin") !== "true") {
      return;
    }

    fetch(`${BACKEND_URL}/url/getAll`, {
      credentials: "include",
      headers: getAuthHeaders(),
    })
      .then((response) => {
        if (response.status === 401 || response.status === 403) {
          clearSession();
          setUser(null);
          setAllUrls([]);
          throw new Error("Session expired");
        }
        if (!response.ok) {
          throw new Error("Failed to fetch URLs");
        }
        return response.json();
      })
      .then((data) => {
        if (data && Array.isArray(data.allUrl)) {
          setAllUrls(data.allUrl);
        }
      })
      .catch((error) => console.error(error));
  }, [userEmail]);

  return (
    <Context.Provider
      value={{
        allUrls,
        setAllUrls,
        online,
        setOnline,
        user,
        setUser,
        theme,
        toggleTheme,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export default ContextProvider;
