import { useState, useRef, useEffect } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

const HOLD_DELAY_MS = 180;

const PasswordInput = ({
  id,
  label,
  placeholder,
  value,
  onChange,
  required = false,
  styles,
  showLabel = "Show password",
  hideLabel = "Hide password",
}) => {
  const [isToggled, setIsToggled] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const holdTimerRef = useRef(null);
  const didHoldRef = useRef(false);

  const isVisible = isToggled || isHolding;

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => clearHoldTimer, []);

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    didHoldRef.current = false;
    setIsHolding(true);
    clearHoldTimer();
    holdTimerRef.current = setTimeout(() => {
      didHoldRef.current = true;
    }, HOLD_DELAY_MS);
  };

  const handlePointerRelease = () => {
    clearHoldTimer();
    setIsHolding(false);
  };

  const handleClick = () => {
    if (didHoldRef.current) {
      didHoldRef.current = false;
      return;
    }
    setIsToggled((prev) => !prev);
  };

  return (
    <div className={styles.inputGroup}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.passwordWrapper}>
        <input
          id={id}
          type={isVisible ? "text" : "password"}
          placeholder={placeholder}
          className={`${styles.input} ${styles.passwordInput}`}
          value={value}
          onChange={onChange}
          required={required}
        />
        <button
          type="button"
          className={styles.eyeBtn}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerRelease}
          onPointerLeave={handlePointerRelease}
          onPointerCancel={handlePointerRelease}
          onClick={handleClick}
          aria-label={isVisible ? hideLabel : showLabel}
          title="Click to toggle or press and hold to peek"
        >
          {isVisible ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
    </div>
  );
};

export default PasswordInput;
