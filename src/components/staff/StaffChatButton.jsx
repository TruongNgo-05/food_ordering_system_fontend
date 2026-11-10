import { useState, useEffect, useRef } from "react";
import { MessageOutlined, CloseOutlined } from "@ant-design/icons";
import StaffChatDetail from "../modal/staff/StaffChatDetail";
import chatService from "../../services/chatService";

const mapConversation = (item) => ({
  id: item.conversationId,
  customer: item.customerName || "Khách",
  avatar: getAvatarUrl(item.customerAvatar),
  lastMessage: item.lastMessage || "",
  time: formatTime(item.lastTime),
  unread: item.unreadCount,
  status: item.status,
});
const formatTime = (time) => {
  if (!time) return "";

  const date = new Date(time);

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const IMG_BASE_URL = import.meta.env.VITE_IMG_URL || "";

const getAvatarUrl = (avatar) => {
  if (!avatar) return null;
  if (avatar.startsWith("http://") || avatar.startsWith("https://")) {
    return avatar;
  }
  return `${IMG_BASE_URL}${avatar}`;
};

const StaffChatButton = () => {
  const [open, setOpen] = useState(false);

  const [selectedChat, setSelectedChat] = useState(null);

  const [conversations, setConversations] = useState([]);

  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const loadedPages = useRef(1);
  const requestId = useRef(0);

  useEffect(() => {
    const counter = requestId;
    if (!open) return;
    let alive = true;
    const refresh = async () => {
      const id = ++requestId.current;
      try {
        const pages = await Promise.all(
          Array.from({ length: loadedPages.current }, (_, page) =>
            chatService.getConversations(page, 10),
          ),
        );
        if (!alive || id !== requestId.current) return;
        const unique = new Map();
        pages.forEach((response) =>
          (response.data.content || []).forEach((item) =>
            unique.set(item.conversationId, item),
          ),
        );
        setConversations([...unique.values()].map(mapConversation));
        setHasMore(!pages.at(-1).data.last);
      } catch (error) {
        console.error("Không tải được tin nhắn", error);
      }
    };
    void refresh();
    const timer = setInterval(refresh, 5000);
    return () => {
      alive = false;
      clearInterval(timer);
      counter.current++;
    };
  }, [open]);

  const loadMore = async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const id = ++requestId.current;
    try {
      const response = await chatService.getConversations(
        loadedPages.current,
        10,
      );
      if (id !== requestId.current) return;
      setConversations((previous) => [
        ...previous,
        ...(response.data.content || [])
          .filter(
            (item) => !previous.some((row) => row.id === item.conversationId),
          )
          .map(mapConversation),
      ]);
      loadedPages.current++;
      setHasMore(!response.data.last);
    } catch (error) {
      console.error("Không tải được khách hàng tiếp theo", error);
    } finally {
      setLoading(false);
    }
  };

  // format thời gian

  // CLICK VÀO 1 CUSTOMER

  const handleSelectChat = async (item) => {
    try {
      setSelectedChat(item);

      await chatService.staffMarkAsRead(item.id);

      setConversations((prev) =>
        prev.map((c) =>
          c.id === item.id
            ? {
                ...c,
                unread: 0,
              }
            : c,
        ),
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <button
        className="staff-chat-button"
        onClick={() => {
          if (!open) {
            loadedPages.current = 1;
            setConversations([]);
          }
          setHasMore(false);
          setOpen(!open);
        }}
      >
        <MessageOutlined />

        <span>Chat</span>
      </button>

      {open && (
        <div className="staff-chat-modal">
          <div className="staff-chat-header">
            {selectedChat ? (
              <>
                <span>Tin nhắn khách hàng</span>
              </>
            ) : (
              <span>Tin nhắn khách hàng</span>
            )}

            <button
              className="staff-chat-close"
              onClick={() => {
                setOpen(false);

                setSelectedChat(null);
              }}
            >
              <CloseOutlined />
            </button>
          </div>

          {!selectedChat ? (
            <div className="staff-chat-list">
              {conversations.map((item) => (
                <div
                  key={item.id}
                  className="staff-chat-item"
                  onClick={() => handleSelectChat(item)}
                >
                  <div className="staff-chat-avatar">
                    {item.avatar ? (
                      <img
                        src={item.avatar}
                        alt={item.customer}
                        onError={(e) => {
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "flex";
                        }}
                      />
                    ) : null}
                    <span
                      className="staff-chat-avatar-fallback"
                      style={{ display: item.avatar ? "none" : "flex" }}
                    >
                      {item.customer.charAt(0)}
                    </span>
                  </div>

                  <div className="staff-chat-info">
                    <div className="staff-chat-top">
                      <strong>{item.customer}</strong>

                      <span>{item.time}</span>
                    </div>

                    <div className="staff-chat-message">{item.lastMessage}</div>
                  </div>

                  {item.unread > 0 && (
                    <div className="staff-chat-unread">{item.unread}</div>
                  )}
                </div>
              ))}
              {hasMore && (
                <button
                  className="staff-chat-more"
                  disabled={loading}
                  onClick={loadMore}
                >
                  {loading ? "Đang tải..." : "Xem thêm 10 khách hàng"}
                </button>
              )}
            </div>
          ) : (
            <StaffChatDetail
              chat={selectedChat}
              onBack={() => setSelectedChat(null)}
              onSend={async (text) => {
                try {
                  const res = await chatService.sendStaffMessage({
                    conversationId: selectedChat.id,

                    content: text,
                  });

                  setSelectedChat((prev) => ({
                    ...prev,

                    messages: [...(prev.messages || []), res.data],

                    lastMessage: text,
                  }));

                  setConversations((prev) =>
                    prev.map((item) =>
                      item.id === selectedChat.id
                        ? {
                            ...item,
                            lastMessage: text,
                          }
                        : item,
                    ),
                  );
                } catch (error) {
                  console.error("send message error", error);
                }
              }}
            />
          )}
        </div>
      )}
    </>
  );
};

export default StaffChatButton;
