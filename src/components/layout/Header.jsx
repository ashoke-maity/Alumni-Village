import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import axios from "../../apis/axios";
import socket from "../../socket/socket";
import { getTokenData } from "../../utils/helpers";
import {
  Bell,
  User,
  Search,
  LogOut,
  Settings,
  Users,
  Menu,
  X,
  Trash2,
  Check,
  UserSearch,
  Activity,
  Mail,
} from "lucide-react";

function Header({ onUserClick, onPostClick, onViewChange, currentView, onLogoClick }) {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const searchDropdownRef = useRef(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [profileImage, setProfileImage] = useState(""); // Add this state
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""
    }`.toUpperCase();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      const notifRes = await axios.get(
        `${import.meta.env.VITE_USER_API_URL}/notifications`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setNotifications(notifRes.data.notifications);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) return;
      const response = await axios.get(
        `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const { Email, FirstName, LastName, profileImage } = response.data.user;
      setEmail(Email);
      setFirstName(FirstName);
      setLastName(LastName);
      setProfileImage(profileImage);
    } catch (err) {
      console.log("Failed to fetch user info", err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setNotifications([]);
      setEmail("");
      setFirstName("");
      setLastName("");
      setProfileImage("");
      return;
    }

    fetchNotifications();
    fetchProfile();

    const fetchUnreadMessages = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_USER_API_URL}/user/messages`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.status === 1) {
          setUnreadMsgCount(res.data.unreadCount || 0);
        }
      } catch (err) {
        console.error("Failed to fetch unread message count", err);
      }
    };
    fetchUnreadMessages();

    const tokenData = getTokenData();
    const registerRoom = () => {
      if (tokenData?.id) {
        socket.emit("register", tokenData.id);
      }
    };
    registerRoom();
    socket.on("connect", registerRoom);

    const handleNewNotification = (notification) => {
      setNotifications((prev) => {
        if (prev.some((n) => n._id === notification._id)) return prev;
        return [notification, ...prev];
      });
    };
    const handleNewAdminMessage = () => {
      setUnreadMsgCount((prev) => prev + 1);
    };
    const handleNewBatchMessageReply = ({ reply }) => {
      if (reply && reply.senderType !== "user") {
        fetchUnreadMessages();
      }
    };

    socket.on("newNotification", handleNewNotification);
    socket.on("newAdminMessage", handleNewAdminMessage);
    socket.on("newBatchMessageReply", handleNewBatchMessageReply);
    window.addEventListener("adminMessagesUpdated", fetchUnreadMessages);

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target)
      ) {
        setNotificationOpen(false);
      }
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(e.target)
      ) {
        setSearchResults(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      socket.off("connect", registerRoom);
      socket.off("newNotification", handleNewNotification);
      socket.off("newAdminMessage", handleNewAdminMessage);
      socket.off("newBatchMessageReply", handleNewBatchMessageReply);
      window.removeEventListener("adminMessagesUpdated", fetchUnreadMessages);
    };
  }, []);

  const handleAccept = async (senderId) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/accept-follow`,
        { senderId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setNotifications((prev) =>
        prev.filter((n) => n.sender?._id !== senderId)
      );
      toast.success("Connection request accepted!");
    } catch (err) {
      console.error("Failed to accept request", err);
      toast.error("Failed to accept connection.");
    }
  };

  const handleDecline = async (senderId) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/reject-request`,
        { senderId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setNotifications((prev) =>
        prev.filter((n) => n.sender?._id !== senderId)
      );
      toast.info("Connection request declined.");
    } catch (err) {
      console.error("Failed to decline request", err);
      toast.error("Failed to decline connection.");
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const markAll = notifications.map((notif) =>
        axios.put(
          `${import.meta.env.VITE_USER_API_URL}/${notif._id}/read`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        )
      );
      await Promise.all(markAll);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const handleDeleteNotification = async (id) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(`${import.meta.env.VITE_USER_API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error("Failed to delete notification", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Debounce search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      setSearchError("");
      return;
    }
    setSearchLoading(true);
    setSearchError("");
    const timeout = setTimeout(async () => {
      try {
        const token = localStorage.getItem("authToken");
        const searchRes = await axios.get(
          `${import.meta.env.VITE_USER_API_URL
          }/search/all?query=${searchQuery}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setSearchResults(searchRes.data);
        if (
          (!searchRes.data.users || searchRes.data.users.length === 0) &&
          (!searchRes.data.posts || searchRes.data.posts.length === 0)
        ) {
          setSearchError("No results found.");
        }
      } catch (error) {
        setSearchError("Search failed. Please try again.");
        setSearchResults(null);
      } finally {
        setSearchLoading(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(timeout);
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-50 w-full bg-red-500 border-b border-red-600 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link
          to="/home"
          className="text-2xl font-bold flex items-center gap-2 text-white"
          onClick={(e) => {
            if (onLogoClick) {
              e.preventDefault();
              if (currentView !== "feed" && onViewChange) {
                onViewChange("feed");
                // Wait for view to change, then scroll
                setTimeout(() => {
                  onLogoClick();
                }, 100);
              } else {
                onLogoClick();
              }
            }
          }}
        >
          <img
            className="w-50 object-fit rounded-md"
            alt="Logo"
            src="/images/sof_tig_tiu_white.png"
          />
        </Link>

        <button
          className="md:hidden flex items-center text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 justify-center ml-8">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder="Search"
              className="w-full pl-10 pr-4 py-2 rounded-md border border-transparent text-gray-900 placeholder-gray-500 bg-white focus:outline-none focus:ring-2 focus:ring-white/20 transition-all shadow-sm"
              // onClick={handleSearch}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  // handleSearch();
                }
              }}
            />
            <Search
              className="absolute left-3 top-2.5 text-gray-400 pointer-events-none"
              size={16}
            />
          </div>
        </div>

        {/* notification */}
        <div className="hidden md:flex items-center gap-6 text-white text-sm font-medium">
          <div className="relative" ref={notificationRef}>
            <button
              className="relative flex items-center gap-1 hover:text-gray-200 transition-colors"
              title="Notifications"
              onClick={() => setNotificationOpen(!notificationOpen)}
            >
              <div className="flex cursor-pointer">
              <Bell size={20} />
              {notifications.some((n) => !n.isRead) && (
                <span className="absolute top-0 right-0 inline-block w-2 h-2 bg-white rounded-full"></span>
              )}
              <span className="hidden lg:inline">Notification</span>
              </div>
            </button>

            {notificationOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg z-50 p-3 border text-sm overflow-hidden">
                <div className="flex justify-between items-center border-b pb-2 mb-2">
                  <h3 className="font-semibold text-gray-800">Notifications</h3>
                  <span
                    className="text-xs text-red-600 cursor-pointer hover:underline"
                    onClick={handleMarkAllAsRead}
                  >
                    Mark all as read
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-center text-sm text-gray-500">
                      No new notifications
                    </p>
                  ) : (
                    notifications.map((notif, index) => (
                      <div
                        key={notif._id || index}
                        onClick={async () => {
                          if (notif.type === "admin-message") {
                            if (!notif.isRead) {
                              try {
                                const token = localStorage.getItem("authToken");
                                await axios.put(
                                  `${import.meta.env.VITE_USER_API_URL}/${notif._id}/read`,
                                  {},
                                  { headers: { Authorization: `Bearer ${token}` } }
                                );
                                setNotifications((prev) =>
                                  prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
                                );
                              } catch (err) {
                                console.error("Failed to mark notification read", err);
                              }
                            }
                            setNotificationOpen(false);
                            if (onViewChange) {
                              onViewChange("messages");
                            } else {
                              navigate("/home?view=messages");
                            }
                          }
                        }}
                        className={`py-2 border-b border-gray-100 hover:bg-gray-50 transition-colors px-2 rounded flex justify-between items-start ${
                          notif.type === "admin-message" ? "cursor-pointer" : ""
                        } ${!notif.isRead ? "bg-red-50/40" : ""}`}
                      >
                        <div>
                          <p className="text-sm text-gray-800">{notif.message}</p>
                          <span className="text-xs text-gray-500">
                            {notif.timeAgo || notif.createdAt}
                          </span>

                          {/* Only show buttons for pending follow requests */}
                          {notif.type === "follow-request" && notif.sender && (
                            <div className="mt-2 flex gap-2">
                              <button
                                onClick={() => handleAccept(notif.sender._id)}
                                className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-all"
                                title="Accept"
                              >
                                <Check size={16} />
                              </button>
                              <button
                                onClick={() => handleDecline(notif.sender._id)}
                                className="bg-red-500 hover:bg-red-600 text-white p-1 rounded-full transition-all"
                                title="Decline"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteNotification(notif._id)}
                          title="Delete"
                          className="text-gray-400 hover:text-red-500 ml-2"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-2 pt-2 text-center">
                  <Link
                    to="/notifications"
                    className="text-red-600 text-sm font-medium hover:underline"
                  >
                    View All Notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-red-400"></div>

          <button
            onClick={() => {
              if (onViewChange) {
                onViewChange("messages");
                navigate("/home?view=messages");
              } else {
                navigate("/messages");
              }
            }}
            className="relative flex items-center gap-1 hover:text-gray-200 transition-colors"
            title="Messages"
          >
            <div className="flex items-center cursor-pointer relative">
              <Mail size={20} />
              {unreadMsgCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-white text-red-600 rounded-full leading-none">
                  {unreadMsgCount}
                </span>
              )}
              <span className="hidden lg:inline px-1">Messages</span>
            </div>
          </button>

          <div className="w-px h-6 bg-red-400"></div>

          <button
            onClick={() => {
              if (onViewChange) {
                onViewChange("find-people");
                navigate("/home?view=find-people");
              } else {
                navigate("/find-people");
              }
            }}
            className="flex items-center gap-1 hover:text-gray-200 transition-colors"
          >
            <div className="flex cursor-pointer">
            <UserSearch size={20} />
            <span className="hidden lg:inline px-1">Find People</span>
            </div>
          </button>

          <div className="w-px h-6 bg-red-400"></div>

          <button
            onClick={() => {
              if (onViewChange) {
                onViewChange("network");
                navigate("/home?view=network");
              } else {
                navigate("/network");
              }
            }}
            className="flex items-center gap-1 hover:text-gray-200 transition-colors"
          >
            <div className="flex cursor-pointer">
            <Users size={20} />
            <span className="hidden lg:inline px-1">My Network</span>
            </div>
          </button>

          {/* my profile */}
          <div className="w-px h-6 bg-red-400"></div>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 text-white rounded-full border border-red-400 hover:border-white transition-colors px-2 py-1 text-sm cursor-pointer"
            >
              <div className="bg-white rounded-full w-8 h-8 flex items-center justify-center text-red-600 font-semibold uppercase overflow-hidden">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="Profile"
                    className="w-8 h-8 object-cover rounded-full"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  initials || <User size={20} />
                )}
              </div>
              <span className="hidden lg:inline">{firstName}</span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border text-sm z-50 py-1">
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 text-gray-700"
                >
                  <Users size={16} />
                  View Profile
                </button>
                 <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/profile/edit');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 text-gray-700"
                >
                  <User size={16} />
                  Edit Profile
                </button>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    navigate('/home?view=activities');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 text-gray-700"
                >
                  <Activity size={16} />
                  Your Activities
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 cursor-pointer flex items-center gap-2 text-red-600"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Display Search Results */}
        {searchQuery.trim() && (
          <div
            ref={searchDropdownRef}
            className="absolute left-[41.25rem] -translate-x-1/2 mt-1 w-110 max-h-60 bg-white border border-gray-200 rounded-b-xl shadow-lg z-50 overflow-y-auto transition-all"
            style={{ top: "73%" }}
          >
            <ul className="divide-y divide-gray-100">
              {searchLoading && (
                <li className="px-3 py-2 text-sm text-gray-400">
                  Searching...
                </li>
              )}
              {searchError && !searchLoading && (
                <li className="px-3 py-2 text-sm text-gray-400">
                  {searchError}
                </li>
              )}
              {!searchLoading &&
                !searchError &&
                searchResults?.users?.length > 0 && (
                  <>
                    {searchResults.users.map((user) => (
                      <li
                        key={user._id}
                        className="px-3 py-2 text-sm hover:bg-red-50 transition rounded flex items-center gap-2 cursor-pointer"
                      >
                        <Link
                          to="#"
                          className="flex items-center gap-2 w-full text-gray-700"
                          onClick={() => {
                            onUserClick && onUserClick(user._id);
                            setSearchResults(null);
                            setSearchQuery(""); // Optionally clear search
                          }}
                        >
                          <span className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                            {user.FirstName?.[0]}
                            {user.LastName?.[0]}
                          </span>
                          <span className="truncate">
                            {user.FirstName} {user.LastName}
                          </span>
                        </Link>
                      </li>
                    ))}
                    {searchResults.posts?.length > 0 && (
                      <li className="px-3 py-1 text-xs text-gray-400 font-semibold select-none">
                        Posts
                      </li>
                    )}
                  </>
                )}
              {!searchLoading &&
                !searchError &&
                searchResults?.posts?.map((post) => (
                  <li
                    key={post._id}
                    className="px-3 py-2 text-sm hover:bg-red-50 transition rounded flex items-center gap-2 cursor-pointer"
                  >
                    <Link
                      to="#"
                      className="flex items-center gap-2 w-full text-gray-700"
                      onClick={() => {
                        onPostClick && onPostClick(post._id); // Call the new handler
                        setSearchResults(null);
                        setSearchQuery("");
                      }}
                    >
                      <span className="text-red-500">📝</span>
                      <span className="truncate">
                        {post.title || post.caption || post.content}
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        )}

        {/* Mobile view */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-2 bg-white border rounded-md shadow p-4 text-sm space-y-3">
            <Link
              to="/profile"
              className="block hover:text-red-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Profile
            </Link>
            <Link
              to="/messages"
              className="block hover:text-red-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Messages {unreadMsgCount > 0 ? `(${unreadMsgCount})` : ""}
            </Link>
            <Link
              to="/notifications"
              className="block hover:text-red-600"
              onClick={() => setMobileMenuOpen(false)}
            >
              Notifications
            </Link>
            <button
              onClick={handleLogout}
              className="block w-full text-left text-red-600 hover:text-red-800"
            >
              Logout
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
