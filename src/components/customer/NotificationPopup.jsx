import { useEffect, useState } from "react";
import { Modal } from "antd";
import { getDisplaySettings } from "../../services/displaySettings";
import { mediaUrl } from "../../utils/mediaUrl";

function NotificationSession({ loginSession }) {
  const [notification, setNotification] = useState(null);
  const dismissedKey = (revision) => `notification-${loginSession}-${revision}`;
  useEffect(() => {
    let active = true;
    getDisplaySettings("notification")
      .then((data) => {
        if (
          active &&
          data.enabled &&
          data.content &&
          data.revision &&
          !sessionStorage.getItem(
            `notification-${loginSession}-${data.revision}`,
          )
        ) {
          setNotification(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [loginSession]);
  const close = () => {
    if (notification)
      sessionStorage.setItem(dismissedKey(notification.revision), "1");
    setNotification(null);
  };
  return (
    <Modal
      open={!!notification}
      onCancel={close}
      footer={null}
      width={460}
      centered
      title={notification?.title || "Thông báo dành cho bạn"}
    >
      {notification && (
        <>
          {notification.image && (
            <img
              src={mediaUrl(notification.image)}
              alt={notification.title || "Thông báo"}
              style={{
                width: "100%",
                maxHeight: "55vh",
                objectFit: "contain",
                borderRadius: 12,
              }}
            />
          )}
          <p
            style={{
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              marginTop: 16,
            }}
          >
            {notification.content}
          </p>
        </>
      )}
    </Modal>
  );
}

export default function NotificationPopup({ isLoggedIn }) {
  const loginSession = sessionStorage.getItem("promotion-login") || "session";
  return isLoggedIn ? (
    <NotificationSession key={loginSession} loginSession={loginSession} />
  ) : null;
}
