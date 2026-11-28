import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { FiAlertTriangle, FiCheck, FiCopy, FiDownload, FiX } from "react-icons/fi";
import { IoQrCodeOutline } from "react-icons/io5";
import styles from "../styles/UrlList.module.css";

function isLocalLoopback() {
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

const QrCodeModal = ({ url, onClose }) => {
  const [mode, setMode] = useState(() =>
    isLocalLoopback() ? "direct" : "short"
  );
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const shortLink = url ? `${window.location.origin}/${url.shortUrl}` : "";
  const directLink = url?.longUrl || "";
  const encodedUrl = mode === "short" ? shortLink : directLink;
  const isInactive = url?.isActive === false;

  useEffect(() => {
    if (!encodedUrl) return undefined;
    let active = true;

    QRCode.toDataURL(encodedUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch((err) => {
        console.error("QR generation failed:", err);
      });

    return () => {
      active = false;
    };
  }, [encodedUrl]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (!url) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(encodedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className={styles.modalOverlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className={styles.modalCard}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitleWrap}>
            <span className={styles.modalIconBadge}>
              <IoQrCodeOutline />
            </span>
            <div>
              <h3 id="qr-modal-title">QR Code</h3>
              <p>/{url.shortUrl}</p>
            </div>
          </div>
          <button
            type="button"
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Close QR modal"
          >
            <FiX />
          </button>
        </div>

        <div className={styles.qrModeSwitch} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "direct"}
            className={`${styles.qrModeBtn} ${mode === "direct" ? styles.qrModeBtnActive : ""
              }`}
            onClick={() => setMode("direct")}
          >
            Open Website Directly
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "short"}
            className={`${styles.qrModeBtn} ${mode === "short" ? styles.qrModeBtnActive : ""
              }`}
            onClick={() => setMode("short")}
          >
            Short Link (Tracks Clicks)
          </button>
        </div>

        {isInactive && mode === "short" && (
          <div className={styles.qrWarning}>
            <FiAlertTriangle />
            <span>
              This link is currently Inactive. Activate it or switch to Open
              Website Directly.
            </span>
          </div>
        )}

        <div className={styles.qrFrame}>
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${encodedUrl}`}
              className={styles.qrImage}
            />
          ) : (
            <div className={styles.qrPlaceholder}>Generating QR...</div>
          )}
        </div>

        <p className={styles.qrTargetText} title={encodedUrl}>
          {encodedUrl}
        </p>

        <div className={styles.modalActions}>
          <button
            type="button"
            className={styles.modalSecondaryBtn}
            onClick={handleCopy}
          >
            {copied ? <FiCheck /> : <FiCopy />}
            <span>{copied ? "Copied" : "Copy URL"}</span>
          </button>
          <a
            href={qrDataUrl || "#"}
            download={`qr-${url.shortUrl}.png`}
            className={styles.modalPrimaryBtn}
            aria-disabled={!qrDataUrl}
          >
            <FiDownload />
            <span>Download PNG</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;

