import { useContext } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { Context } from "../context/Context";
import styles from "../styles/ThemeToggle.module.css";

const ThemeToggle = ({ floating = false }) => {
  const { theme, toggleTheme } = useContext(Context);
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`${styles.toggleBtn} ${floating ? styles.floating : ""}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <FiSun /> : <FiMoon />}
    </button>
  );
};

export default ThemeToggle;
