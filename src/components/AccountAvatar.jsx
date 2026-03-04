// src/components/AccountAvatar.jsx
import { useEffect, useState } from "react";
import api from "../utilities/axiosConfig";

export default function AccountAvatar({
  size = 40,
  className = "",
  title = "Account",
  onClick,
}) {
  const [src, setSrc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let urlToRevoke = null;

    (async () => {
      try {
        // Authenticated request
        const res = await api.get("/api/account/profile-image", {
          responseType: "blob",
        });
        if (!mounted) return;
        const blobUrl = URL.createObjectURL(res.data);
        urlToRevoke = blobUrl;
        setSrc(blobUrl);
      } catch {
        if (!mounted) return;
        setSrc("/icons/user-circle.svg"); // fallback
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      if (urlToRevoke) URL.revokeObjectURL(urlToRevoke);
    };
  }, []);

  return (
    <img
      src={src || "/icons/user-circle.svg"}
      alt="Account"
      title={title}
      onClick={onClick}
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        border: "1px solid #fca311",
        display: loading ? "none" : "block",
      }}
      onLoad={(e) => (e.currentTarget.style.display = "block")}
    />
  );
}
