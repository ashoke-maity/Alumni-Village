import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PostCard from "./PostCard";
import PostModal from "../Home/PostModal";
import MobileHeader from "./Header";
import MobileAdminAnnouncements from "./AdminAnnouncements";
import AdminMessagesBanner from "../Home/AdminMessagesBanner";
import UserMessagesView from "../Home/UserMessagesView";
import {
  Users,
  Bookmark,
  Calendar,
  Plus,
  Briefcase,
  ChevronRight,
  Home as HomeIcon,
  X,
  UserCheck,
  Mail,
} from "lucide-react";
import axios from "../../apis/axios";
import { io } from "socket.io-client";
import { getTokenData } from "../../utils/helpers";
import { toast } from "react-toastify";

function MobileMainLayout({ loading }) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [PassoutYear, setPassoutYear] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  const [profileImage, setProfileImage] = useState("");
  const [postType, setPostType] = useState("regular");
  const socket = io(import.meta.env.VITE_SERVER_ROUTE);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("view") || "feed";
  const setActiveTab = (view) => {
    setSearchParams({ view });
  };
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);

  // Following and Followers state
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [followingLoading, setFollowingLoading] = useState(true);
  const [followersLoading, setFollowersLoading] = useState(true);

  // Add connectionIds and followingIds Sets
  const connectionIds = new Set(followers.map((u) => u._id));
  const followingIds = new Set(following.map((u) => u._id));

  // Posts state and loading/error for posts
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");

  // User's posts state
  const [userPosts, setUserPosts] = useState([]);
  const [userPostsLoading, setUserPostsLoading] = useState(true);
  const [userPostsError, setUserPostsError] = useState("");

  // Saved items state
  const [savedItems, setSavedItems] = useState([]);
  const [savedItemsLoading, setSavedItemsLoading] = useState(true);
  const [savedItemsError, setSavedItemsError] = useState("");

  // Activities state
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState("");

  // New post editing state
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState("");

  // User inbox messages
  const [inboxMessages, setInboxMessages] = useState([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );

        const { FirstName, LastName, PassoutYear, profileImage } = response.data.user;
        setFirstName(FirstName);
        setLastName(LastName);
        setPassoutYear(PassoutYear);
        setProfileImage(profileImage || "");
      } catch (err) {
        console.error("Failed to fetch profile info:", err);
      }
    };

    fetchProfile();
  }, []);

  // Fetch following and followers
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        // Fetch following
        const followingResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/following`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        setFollowing(followingResponse.data.following);
        setFollowingLoading(false);

        // Fetch followers
        const followersResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/followers`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        setFollowers(followersResponse.data.followers);
        setFollowersLoading(false);
      } catch (err) {
        console.error("Failed to fetch connections:", err);
        setFollowingLoading(false);
        setFollowersLoading(false);
      }
    };

    fetchConnections();
  }, []);

  useEffect(() => {
    // Fetch all posts for the feed: user posts + admin jobs/events/stories
    const fetchAllPosts = async () => {
      setPostsLoading(true);
      setPostsError("");
      try {
        const token = localStorage.getItem("authToken");
        // Fetch user posts (others)
        const userPostsPromise = axios.get(
          `${import.meta.env.VITE_USER_API_URL}/view/others`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        // Fetch admin jobs (correct endpoint is /view/admin/jobs)
        const adminJobsPromise = axios.get(
          `${import.meta.env.VITE_USER_API_URL}/view/admin/jobs`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        // Fetch admin events
        const adminEventsPromise = axios.get(
          `${import.meta.env.VITE_USER_API_URL}/admin-events`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        // Fetch admin stories
        const adminStoriesPromise = axios.get(
          `${import.meta.env.VITE_USER_API_URL}/admin-stories`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const [userPostsRes, adminJobsRes, adminEventsRes, adminStoriesRes] = await Promise.all([
          userPostsPromise,
          adminJobsPromise,
          adminEventsPromise,
          adminStoriesPromise,
        ]);



        // Tag and flatten posts
        let userPosts = [];
        if (Array.isArray(userPostsRes.data)) {
          userPosts = userPostsRes.data.map((p) => ({ ...p, _postType: "user" }));
        } else if (Array.isArray(userPostsRes.data.posts)) {
          userPosts = userPostsRes.data.posts.map((p) => ({ ...p, _postType: "user" }));
        }
        const adminJobs = (adminJobsRes.data?.jobs || adminJobsRes.data || []).map((j) => ({ ...j, _postType: "adminJob" }));
        const adminEvents = (adminEventsRes.data?.events || adminEventsRes.data || []).map((e) => ({ ...e, _postType: "adminEvent" }));
        const adminStories = (adminStoriesRes.data?.stories || adminStoriesRes.data || []).map((s) => ({ ...s, _postType: "adminStory" }));

        // Merge and sort by createdAt/Date
        const allPosts = [...userPosts, ...adminJobs, ...adminEvents, ...adminStories].sort((a, b) => {
          const dateA = new Date(a.createdAt || a.Date || 0);
          const dateB = new Date(b.createdAt || b.Date || 0);
          return dateB - dateA;
        });
        setPosts(allPosts);
      } catch (err) {
        setPostsError("Failed to load posts.");
        console.error(err);
      } finally {
        setPostsLoading(false);
      }
    };

    fetchAllPosts();
  }, []);

  // Fetch user's posts
  useEffect(() => {
    const fetchUserPosts = async () => {
      setUserPostsLoading(true);
      setUserPostsError("");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/view/my/posts`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        setUserPosts(response.data);
      } catch (err) {
        setUserPostsError("Failed to load your posts.");
        console.error(err);
      } finally {
        setUserPostsLoading(false);
      }
    };

    fetchUserPosts();
  }, []);

  // Fetch saved items
  useEffect(() => {
    const fetchSavedItems = async () => {
      setSavedItemsLoading(true);
      setSavedItemsError("");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/saved/posts`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        setSavedItems(response.data);
      } catch (err) {
        setSavedItemsError("Failed to load saved items.");
        console.error(err);
      } finally {
        setSavedItemsLoading(false);
      }
    };

    if (activeTab === "bookmarks") {
      fetchSavedItems();
    }
  }, [activeTab]);

  // Fetch user activities on tab change
  useEffect(() => {
    const fetchActivities = async () => {
      setActivitiesLoading(true);
      setActivitiesError("");
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/activities`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("authToken")}`,
            },
          }
        );
        setActivities(response.data);
      } catch (err) {
        setActivitiesError("Failed to load your activities.");
        console.error(err);
      } finally {
        setActivitiesLoading(false);
      }
    };

    if (activeTab === "activities") {
      fetchActivities();
    }
  }, [activeTab]);

  const fetchInboxMessages = async () => {
    try {
      setInboxLoading(true);
      const token = localStorage.getItem("authToken");
      if (!token) return;
      const res = await axios.get(`${import.meta.env.VITE_USER_API_URL}/user/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.status === 1) {
        setInboxMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error("Failed to fetch user messages:", err);
    } finally {
      setInboxLoading(false);
    }
  };

  // ✅ WebSocket listener for new posts and admin messages
  useEffect(() => {
    const tokenData = getTokenData();
    const registerRoom = () => {
      if (tokenData?.id) {
        socket.emit("register", tokenData.id);
      }
    };
    registerRoom();
    socket.on("connect", registerRoom);

    fetchInboxMessages();

    socket.on("newPost", (post) => {
      setPosts((prevPosts) => [post, ...prevPosts]); // Add new post at top
    });

    const handleNewAdminMessage = (msg) => {
      setInboxMessages((prev) => {
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [msg, ...prev];
      });
    };

    const handleNewBatchMessageReply = ({ messageId, recipientEntryId, reply }) => {
      if (!reply) return;
      setInboxMessages((prev) =>
        prev.map((m) => {
          if (m.messageId !== messageId && m._id !== recipientEntryId) return m;
          const existing = m.replies || [];
          if (existing.some((r) => r._id === reply._id)) return m;
          return {
            ...m,
            isRead: reply.senderType === "user" ? m.isRead : false,
            replies: [...existing, reply],
          };
        })
      );
    };

    socket.on("newAdminMessage", handleNewAdminMessage);
    socket.on("newBatchMessageReply", handleNewBatchMessageReply);

    // Clean up
    return () => {
      socket.off("connect", registerRoom);
      socket.off("newPost");
      socket.off("newAdminMessage", handleNewAdminMessage);
      socket.off("newBatchMessageReply", handleNewBatchMessageReply);
    };
  }, []);

  useEffect(() => {
    if (activeTab === "messages") {
      fetchInboxMessages();
    }
  }, [activeTab]);

  const handleSendReply = async (recipientEntryId, replyBody) => {
    try {
      const token = localStorage.getItem("authToken");
      const res = await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/user/messages/${recipientEntryId}/reply`,
        { body: replyBody },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.status === 1 && res.data.reply) {
        const reply = res.data.reply;
        setInboxMessages((prev) =>
          prev.map((m) => {
            if (m._id !== recipientEntryId) return m;
            const existing = m.replies || [];
            if (existing.some((r) => r._id === reply._id)) return m;
            return { ...m, replies: [...existing, reply] };
          })
        );
        return true;
      }
      toast.error(res.data?.msg || "Failed to send reply");
      return false;
    } catch (err) {
      console.error("Failed to send reply:", err);
      toast.error(err.response?.data?.msg || "Failed to send reply");
      return false;
    }
  };

  const handleMarkMessageRead = async (recipientEntryId) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.put(
        `${import.meta.env.VITE_USER_API_URL}/user/messages/${recipientEntryId}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInboxMessages((prev) =>
        prev.map((m) =>
          m._id === recipientEntryId ? { ...m, isRead: true, readAt: new Date().toISOString() } : m
        )
      );
    } catch (err) {
      console.error("Failed to mark message read:", err);
    }
  };

  const handleMarkAllMessagesRead = async () => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.put(
        `${import.meta.env.VITE_USER_API_URL}/user/messages/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInboxMessages((prev) =>
        prev.map((m) => ({ ...m, isRead: true, readAt: m.readAt || new Date().toISOString() }))
      );
    } catch (err) {
      console.error("Failed to mark all messages read:", err);
    }
  };

  // Add event listener for post save/unsave
  useEffect(() => {
    socket.on("postSaved", (postId) => {
      if (activeTab === "bookmarks") {
        fetchSavedItems();
      }
    });

    socket.on("postUnsaved", (postId) => {
      if (activeTab === "bookmarks") {
        fetchSavedItems();
      }
    });

    return () => {
      socket.off("postSaved");
      socket.off("postUnsaved");
    };
  }, [activeTab]);

  // Helper to add newly created post to feed immediately
  const handlePostCreate = (newPost) => {
    // Only add to posts if it's not already in posts
    setPosts((prevPosts) => {
      if (prevPosts.some((post) => post._id === newPost._id)) return prevPosts;
      return [newPost, ...prevPosts];
    });
    // Only add to userPosts if it's not already in userPosts
    setUserPosts((prevUserPosts) => {
      if (prevUserPosts.some((post) => post._id === newPost._id))
        return prevUserPosts;
      return [newPost, ...prevUserPosts];
    });
  };

  const openPostModal = (type = "regular") => {
    setPostType(type);
    setShowPostModal(true);
  };

  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""
    }`.toUpperCase();

  useEffect(() => {
    if (activeTab === "network") {
      fetchSuggestedUsers();
    }
  }, [activeTab]);

  const fetchSuggestedUsers = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_USER_API_URL}/all-users`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );
      setSuggestedUsers(res.data.users);
    } catch (err) {
      console.error("Error fetching users", err);
    }
  };

  const handleFollow = async (targetUserId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/follow-request`,
        { targetUserId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.status === 1) {
        setSentRequests((prev) => [...prev, targetUserId]);
      }
    } catch (error) {
      console.error("Failed to send connection request", error);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(
        `${import.meta.env.VITE_USER_API_URL}/delete/post/${postId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setPosts((prev) => prev.filter((p) => p._id !== postId));
    } catch (err) {
      alert("Failed to delete post");
    }
  };

  // handle post edit functionality
  const handleEdit = async (postId) => {
    if (!window.confirm("Are you sure you want to edit this post?")) return;
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.put(
        `${import.meta.env.VITE_USER_API_URL}/user/edit/post/${postId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success) {
        // Navigate to the edit page with the post data
        setEditingPostId(postd);
        setEditContent(post.content);
      } else {
        alert("Failed to fetch post for editing");
      }
    } catch (err) {
      console.error("Error navigating to edit post:", err);
      alert("Failed to navigate to edit post");
    }
  };

  // function to save the edit after editing
  const handleSaveEdit = async (postId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.put(
        `${import.meta.env.VITE_USER_API_URL}/user/edit/post/${postId}`,
        { content: editContent }, // add other fields as needed
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.data.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === postId ? { ...p, content: editContent } : p
          )
        );
        setEditingPostId(null);
      } else {
        alert("Failed to update post");
      }
    } catch (err) {
      alert("Failed to update post");
    }
  };

  return (
    <>
      <MobileHeader
        following={following}
        followers={followers}
        followingLoading={followingLoading}
        followersLoading={followersLoading}
      />
      <div className="bg-gray-50 min-h-screen font-sans pb-16 pt-0">

        {/* Create Post Button - Fixed */}
        <div className="fixed bottom-20 right-4 z-30">
          <button
            onClick={() => openPostModal("regular")}
            className="bg-gradient-to-br from-red-500 to-emerald-400 hover:from-red-600 hover:to-emerald-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_32px_0_rgba(16,185,129,0.28)] -translate-y-2 transition-transform duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-200"
            aria-label="Create Post"
          >
            <Plus size={24} className="text-white drop-shadow" />
          </button>
        </div>

        {/* Content Section */}
        <div className="p-4 mt-2">
          {activeTab === "feed" && (
            <div className="space-y-4">
              {/* Admin Announcements */}
              <MobileAdminAnnouncements />

              {/* Direct / Batch Messages from Administration */}
              <AdminMessagesBanner
                messages={inboxMessages}
                onOpenMessages={() => setActiveTab("messages")}
              />

              {/* Quick Access Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate("/my-posts?view=jobs")}
                  className="bg-white rounded-xl shadow-sm p-4 flex items-center hover:bg-gray-50 transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center mr-3 overflow-hidden">
                    <img src="/images/Techno_logo.png" alt="Logo" className="w-full h-full object-contain p-0.5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-semibold text-gray-800">
                      Available Opportunities
                    </h3>
                    <p className="text-xs text-gray-500">View job openings</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-gray-400" />
                </button>

                <button
                  onClick={() => navigate("/my-posts?view=events")}
                  className="bg-white rounded-xl shadow-sm p-4 flex items-center hover:bg-gray-50 transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center mr-3 overflow-hidden">
                    <img src="/images/Techno_logo.png" alt="Logo" className="w-full h-full object-contain p-0.5" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-sm font-semibold text-gray-800">
                      Upcoming Events
                    </h3>
                    <p className="text-xs text-gray-500">View events</p>
                  </div>
                  <ChevronRight size={16} className="ml-auto text-gray-400" />
                </button>
              </div>

              {/* Post Types Grid */}
              <div className="grid grid-cols-4 gap-2 bg-white p-3 rounded-xl shadow-sm">
                <button
                  onClick={() => openPostModal("regular")}
                  className="flex flex-col items-center py-2 px-1 text-gray-700 hover:bg-red-50 rounded transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center mb-1">
                    <Plus size={20} className="text-red-600" />
                  </div>
                  <span className="text-xs">Post</span>
                </button>

                <button
                  onClick={() => openPostModal("event")}
                  className="flex flex-col items-center py-2 px-1 text-gray-700 hover:bg-amber-50 rounded transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center mb-1">
                    <Calendar size={20} className="text-amber-600" />
                  </div>
                  <span className="text-xs">Event</span>
                </button>

                <button
                  onClick={() => openPostModal("job")}
                  className="flex flex-col items-center py-2 px-1 text-gray-700 hover:bg-blue-50 rounded transition-colors duration-300"
                >
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mb-1">
                    <Briefcase size={20} className="text-blue-600" />
                  </div>
                  <span className="text-xs">Job</span>
                </button>


              </div>

              {/* Posts Feed */}
              <div className="space-y-4">
                {postsLoading ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                    </div>
                    <p className="text-gray-500 mt-4">Loading posts...</p>
                  </div>
                ) : postsError ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
                    <p className="text-red-500 font-medium">{postsError}</p>
                    <button className="mt-3 text-red-600 text-sm hover:underline">
                      Try again
                    </button>
                  </div>
                ) : posts.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                    <div className="w-16 h-16 bg-red-50 rounded-full mx-auto flex items-center justify-center mb-4">
                      <Plus size={24} className="text-red-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      No posts yet
                    </h3>
                    <p className="text-gray-500 mt-2">
                      Be the first to share something with your alumni network!
                    </p>
                    <button
                      onClick={() => openPostModal("regular")}
                      className="mt-4 bg-gradient-to-r from-red-500 to-emerald-400 hover:from-red-600 hover:to-emerald-500 text-white py-2 px-6 rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
                    >
                      Create Post
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {posts.map((post) => {
                      const isAdminPost = ["adminJob", "adminEvent", "adminStory"].includes(post._postType);
                      const bannerTitle = post._postType === "adminJob" ? "Job Opportunities" :
                        post._postType === "adminEvent" ? "Campus Calendar" :
                          post._postType === "adminStory" ? "Spotlight" : "";

                      if (isAdminPost) {
                        return (
                          <div key={post._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-gradient-to-r from-red-500 to-red-600 py-3 px-4 flex items-center">
                              <img src="/images/Techno_logo.png" alt="Logo" className="w-12 h-12 object-contain bg-white rounded-full p-1" />
                              <h2 className="text-white font-bold text-lg ml-3">{bannerTitle}</h2>
                            </div>
                            <div className="p-4">
                              <PostCard post={post} />
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={post._id}
                          className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
                        >
                          <PostCard post={post} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "network" && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Users size={18} className="text-red-500 mr-2" />
                People You May Know
              </h3>
              <div className="divide-y divide-gray-100">
                {suggestedUsers.slice(0, 5).map((user) => {
                  const isRequested = sentRequests.includes(user._id);
                  const isConnected =
                    connectionIds.has(user._id) || followingIds.has(user._id);
                  const isInConnectionsList = followers.some(
                    (conn) => conn._id === user._id
                  );
                  const isInFollowingList = following.some(
                    (follow) => follow._id === user._id
                  );

                  return (
                    <div
                      key={user._id}
                      className={`flex items-center py-3 hover:bg-gray-50 transition-colors duration-300 ${isConnected || isInConnectionsList || isInFollowingList
                        ? "bg-red-50"
                        : ""
                        }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full ${isConnected ||
                          isInConnectionsList ||
                          isInFollowingList
                          ? "bg-gradient-to-br from-red-500 to-emerald-400"
                          : "bg-gradient-to-br from-red-400 to-emerald-500"
                          } flex items-center justify-center text-white font-semibold text-lg mr-3 overflow-hidden`}
                      >
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt={`${user.FirstName} ${user.LastName}`}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            crossOrigin="anonymous"
                            onError={(e) => {
                              console.error("Mobile network user image failed to load:", user.profileImage);
                              e.target.style.display = 'none';
                              e.target.parentNode.innerHTML = `${user.FirstName?.[0] || ''}${user.LastName?.[0] || ''}`;
                            }}
                            onLoad={() => console.log("Mobile network user image loaded successfully:", user._id)}
                          />
                        ) : (
                          <>
                            {user.FirstName?.[0] || ''}
                            {user.LastName?.[0] || ''}
                          </>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold text-gray-800 truncate">
                          {user.FirstName} {user.LastName}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">
                          {user.Bio || user.bio || ""}
                        </p>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                        {isConnected ||
                          isInConnectionsList ||
                          isInFollowingList ? (
                          <button
                            disabled
                            className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md cursor-not-allowed border border-red-200"
                          >
                            <div className="flex items-center">
                              <UserCheck size={16} className="mr-1.5" />
                              Connected
                            </div>
                          </button>
                        ) : isRequested ? (
                          <button
                            disabled
                            className="px-3 py-1.5 text-sm font-medium text-gray-500 bg-gray-100 rounded-md cursor-not-allowed"
                          >
                            Requested
                          </button>
                        ) : (
                          <button
                            onClick={() => handleFollow(user._id)}
                            className="px-3 py-1.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors duration-300"
                          >
                            Connect
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div className="pt-4 text-center">
                  <Link
                    to="/network"
                    className="text-red-600 text-sm font-medium hover:underline"
                  >
                    View All Suggestions
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === "messages" && (
            <UserMessagesView
              messages={inboxMessages}
              loading={inboxLoading}
              onMarkRead={handleMarkMessageRead}
              onMarkAllRead={handleMarkAllMessagesRead}
              onRefresh={fetchInboxMessages}
              onSendReply={handleSendReply}
            />
          )}

          {activeTab === "bookmarks" && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Bookmark size={18} className="text-red-500 mr-2" />
                Your Saved Items
              </h3>
              {savedItemsLoading ? (
                <div className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                  </div>
                  <p className="text-gray-500 mt-4">Loading saved items...</p>
                </div>
              ) : savedItemsError ? (
                <div className="text-center py-8">
                  <p className="text-red-500 font-medium">{savedItemsError}</p>
                  <button className="mt-3 text-red-600 text-sm hover:underline">
                    Try again
                  </button>
                </div>
              ) : savedItems.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-4">
                    <Bookmark size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-600 font-medium mb-1">
                    No saved items yet
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Items you save will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedItems.map((savedPost) => (
                    <div
                      key={savedPost._id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
                    >
                      <PostCard post={savedPost} onUnsave={(id) => {
                        setSavedItems(prev => prev.filter(p => p._id !== id));
                      }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "activities" && (
            <div className="bg-white rounded-xl shadow-sm p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Activity size={18} className="text-red-500 mr-2" />
                Your Activities
              </h3>
              {activitiesLoading ? (
                <div className="text-center py-8">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                  </div>
                  <p className="text-gray-500 mt-4">Loading your activities...</p>
                </div>
              ) : activitiesError ? (
                <div className="text-center py-8">
                  <p className="text-red-500 font-medium">{activitiesError}</p>
                  <button className="mt-3 text-red-600 text-sm hover:underline">
                    Try again
                  </button>
                </div>
              ) : activities.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-4">
                    <Activity size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-600 font-medium mb-1">
                    No activities yet
                  </h3>
                  <p className="text-gray-500 text-sm">
                    Posts you like or comment on will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activities.map((actPost) => (
                    <div
                      key={actPost._id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
                    >
                      <PostCard post={actPost} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "jobs" && (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Image size={18} className="text-red-500 mr-2" />
                My Posts
              </h3>

              {userPostsLoading ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                  </div>
                  <p className="text-gray-500 mt-4">Loading your posts...</p>
                </div>
              ) : userPostsError ? (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
                  <p className="text-red-500 font-medium">{userPostsError}</p>
                  <button className="mt-3 text-red-600 text-sm hover:underline">
                    Try again
                  </button>
                </div>
              ) : userPosts.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm p-4 text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-4">
                    <Image size={24} className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-600 font-medium mb-1">
                    No posts yet
                  </h3>
                  <p className="text-gray-500 text-sm mb-4">
                    Share your thoughts with your alumni network
                  </p>
                  <button
                    onClick={() => openPostModal("regular")}
                    className="bg-gradient-to-r from-red-500 to-emerald-400 hover:from-red-600 hover:to-emerald-500 text-white py-2 px-6 rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
                  >
                    Create Post
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {userPosts.map((post) => (
                    <div
                      key={post._id}
                      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                    >
                      {editingPostId === post._id ? (
                        <div className="p-4">
                          <textarea
                            className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            rows={3}
                          />
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => handleSaveEdit(post._id)}
                              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors duration-200 flex items-center justify-center"
                            >
                              Save Changes
                            </button>
                            <button
                              onClick={() => setEditingPostId(null)}
                              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <PostCard post={post} hideInteractions={editingPostId === post._id} />
                          <div className="px-4 py-3 border-t border-gray-100 flex gap-2">
                            <button
                              onClick={() => {
                                setEditingPostId(post._id);
                                setEditContent(post.content);
                              }}
                              className="flex-1 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 text-sm font-medium transition-colors duration-200 flex items-center justify-center"
                            >
                              Edit Post
                            </button>
                            <button
                              onClick={() => handleDelete(post._id)}
                              className="flex-1 px-4 py-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 text-sm font-medium transition-colors duration-200 flex items-center justify-center"
                            >
                              Delete Post
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t flex justify-between items-center px-4 z-20">
          <button
            onClick={() => setActiveTab("feed")}
            className={`flex flex-col items-center justify-center w-1/4 h-full ${activeTab === "feed" ? "text-red-500" : "text-gray-500"
              }`}
          >
            <HomeIcon size={20} />
            <span className="text-xs mt-1">Home</span>
          </button>
          <button
            onClick={() => setActiveTab("network")}
            className={`flex flex-col items-center justify-center w-1/4 h-full ${activeTab === "network" ? "text-red-500" : "text-gray-500"
              }`}
          >
            <Users size={20} />
            <span className="text-xs mt-1">Network</span>
          </button>
          <button
            onClick={() => setActiveTab("messages")}
            className={`relative flex flex-col items-center justify-center w-1/4 h-full ${activeTab === "messages" ? "text-red-500" : "text-gray-500"
              }`}
          >
            <Mail size={20} />
            {inboxMessages.some((m) => !m.isRead) && (
              <span className="absolute top-2 right-5 w-2 h-2 rounded-full bg-red-500" />
            )}
            <span className="text-xs mt-1">Messages</span>
          </button>
          <button
            onClick={() => setActiveTab("bookmarks")}
            className={`flex flex-col items-center justify-center w-1/4 h-full ${activeTab === "bookmarks" ? "text-red-500" : "text-gray-500"
              }`}
          >
            <Bookmark size={20} />
            <span className="text-xs mt-1">Saved</span>
          </button>
        </div>
      </div>

      {/* Post Modal */}
      <PostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        initials={initials}
        firstName={firstName}
        lastName={lastName}
        profileImage={profileImage}
        onPostCreate={handlePostCreate}
        postType={postType}
      />
    </>
  );
}

export default MobileMainLayout;
