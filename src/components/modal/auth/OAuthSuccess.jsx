import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/authContext";
import { toast } from "react-toastify";

export default function OAuthSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { loginGoogle } = useAuth();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const accessToken = params.get("accessToken");
    const isNew = params.get("new") === "true";
    if (!accessToken) {
      toast.error("Thiếu thông tin đăng nhập. Vui lòng thử lại.");
      navigate("/login", { replace: true });
      return;
    }
    loginGoogle(accessToken)
      .then((user) => {
        toast.success(isNew ? "Đăng ký thành công!" : "Đăng nhập thành công!");
        navigate(
          user?.role === "ADMIN"
            ? "/admin"
            : user?.role === "STAFF"
              ? "/staff"
              : "/",
          { replace: true },
        );
      })
      .catch(() => {
        toast.error("Không thể hoàn tất đăng nhập. Vui lòng thử lại.");
        navigate("/login", { replace: true });
      });
  }, [params, loginGoogle, navigate]);
  return <h3>Đang đăng nhập...</h3>;
}
