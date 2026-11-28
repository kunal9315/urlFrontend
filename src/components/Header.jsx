import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiLink2, FiLogOut } from "react-icons/fi";
import styles from "../styles/header.module.css";
import { Context } from "../context/Context";
import { BACKEND_URL } from "../config";
import ThemeToggle from "./ThemeToggle";

const Header = () => {
  const navigate = useNavigate();
  const { user, setUser, setAllUrls, online } = useContext(Context);

  const handleLogout = () => {
    fetch(`${BACKEND_URL}/user/logout`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.json())
      .catch((err) => {
        console.error("Logout failed:", err);
      })
      .finally(() => {
        localStorage.removeItem("isLogin");
        localStorage.removeItem("user");
        setUser(null);
        setAllUrls([]);
        navigate("/login");
      });
  };

  const userInitial = (user?.name?.trim()?.[0] || user?.email?.[0] || "U").toUpperCase();

  return (
    <header className={styles.headerWrapper}>
      <div className={styles.containerHeader}>
        <button
          type="button"
          className={styles.logoSection}
          onClick={() => navigate("/")}
        >
          <span className={styles.logoIcon}>
            <FiLink2 />
          </span>
          <span className={styles.logoText}>SortSortLink</span>
        </button>

        <div className={styles.rightSection}>
          <ThemeToggle />

          <div
            className={`${styles.statusPill} ${
              online ? styles.statusOnline : styles.statusOffline
            }`}
            title={online ? "Backend API is reachable" : "Waiting for backend API"}
          >
            <span className={styles.statusDot} />
            <span>{online ? "API Online" : "Offline"}</span>
          </div>

          <div className={styles.authSection}>
            {user ? (
              <div className={styles.userGroup}>
                <div className={styles.userBadge}>
                  <span className={styles.avatar}>{userInitial}</span>
                  <span className={styles.userName}>{user.name || user.email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={styles.logoutBtn}
                >
                  <FiLogOut />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className={styles.guestActions}>
                <button
                  type="button"
                  className={styles.loginBtn}
                  onClick={() => navigate("/login")}
                >
                  <span>Sign in</span>
                </button>
                <button
                  type="button"
                  className={styles.signupBtn}
                  onClick={() => navigate("/signup")}
                >
                  <span>Get Started</span>
                  <FiArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
