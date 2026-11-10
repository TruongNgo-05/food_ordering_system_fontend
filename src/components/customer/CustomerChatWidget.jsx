import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import FloatingIcon from "../common/FloatingIcon";
import BackToTopButton from "../common/BackToTopButton";
import ChatModal from "./ChatModal";

function CustomerChatSession({ isLoggedIn, pathname }) {
  const [visible, setVisible] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const canChat = isLoggedIn && !/^\/nhahangnqt(\/|$)/.test(pathname);
  const hiddenRoute =
    /^\/(admin|staff|login|register|reset-password|oauth-success)(\/|$)/.test(
      pathname,
    );
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 280);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);
  if (hiddenRoute || /^\/table-order(\/|$)/.test(pathname)) return null;
  return (
    <>
      {visible && (
        <aside
          className="floating-contact-widget"
          aria-label="Liên hệ và điều hướng"
        >
          {canChat && (
            <FloatingIcon
              type="chat"
              label="Chat với nhà hàng"
              onClick={() => setShowChat((s) => !s)}
            />
          )}
          <FloatingIcon type="zalo" label="Liên hệ Zalo" />
          <BackToTopButton inline />
        </aside>
      )}
      {showChat && canChat && (
        <ChatModal title="Nhà hàng" onClose={() => setShowChat(false)} />
      )}
    </>
  );
}

export default function CustomerChatWidget() {
  const { isLoggedIn } = useAuth();
  const { pathname } = useLocation();
  return (
    <CustomerChatSession
      key={`${pathname}-${isLoggedIn}`}
      isLoggedIn={isLoggedIn}
      pathname={pathname}
    />
  );
}
