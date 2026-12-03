import { React, useEffect, useState, useRef } from "react";
import PostCard from "./PostCard";
import PostModal from "./PostModal";
import AdminAnnouncements from "./AdminAnnouncementsFetchedByUser";
import AdminMessagesBanner from "./AdminMessagesBanner";
import UserMessagesView from "./UserMessagesView";
import ProfileSidebar from "../layout/ProfileSidebar";
import Header from "../layout/Header";
import {
  Users,
  Calendar,
  MailPlus,
  Plus,
  Briefcase,
  Image,
  UserPlus,
  UserCheck,
  X,
  User,
  Search,
  UserSearch,
} from "lucide-react";
import axios from "../../apis/axios";
import socket from "../../socket/socket";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ErrorBoundary } from "../shared";
import { getTokenData } from "../../utils/helpers";
import { toast } from "react-toastify";

function MainLayout({ loading }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentView = searchParams.get("view") || "feed";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPostModal, setShowPostModal] = useState(false);
  const [postType, setPostType] = useState("regular"); // "regular", "event", "job", "media"
  const [adminJobs, setAdminJobs] = useState([]);
  const [adminEvents, setAdminEvents] = useState([]);
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connectionStats, setConnectionStats] = useState({
    connections: 0,
    following: 0,
  });
  const [connectionsList, setConnectionsList] = useState([]);
  const [followingList, setFollowingList] = useState([]);
  const connectionIds = new Set(connectionsList.map((u) => u._id));
  const followingIds = new Set(followingList.map((u) => u._id));

  // New: posts state and loading/error for posts
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState("");

  const [showConnectionsPopup, setShowConnectionsPopup] = useState(false);
  const [showFollowingPopup, setShowFollowingPopup] = useState(false);
  const [filteredPosts, setFilteredPosts] = useState(null);
  const [profileImage, setProfileImage] = useState("");
  const [bio, setBio] = useState("");
  const [adminStories, setAdminStories] = useState([]);
  const [adminStoriesLoading, setAdminStoriesLoading] = useState(true);
  const [adminStoriesError, setAdminStoriesError] = useState("");

  // View-specific states
  const [savedPosts, setSavedPosts] = useState([]);
  const [savedPostsLoading, setSavedPostsLoading] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [eventPosts, setEventPosts] = useState([]);
  const [eventPostsLoading, setEventPostsLoading] = useState(false);
  const [jobPosts, setJobPosts] = useState([]);
  const [jobPostsLoading, setJobPostsLoading] = useState(false);
  const [myPosts, setMyPosts] = useState([]);
  const [myPostsLoading, setMyPostsLoading] = useState(false);

  // Network and FindPeople view states
  const [networkUsers, setNetworkUsers] = useState([]);
  const [networkLoading, setNetworkLoading] = useState(false);
  const [findPeopleUsers, setFindPeopleUsers] = useState([]);
  const [findPeopleLoading, setFindPeopleLoading] = useState(false);
  const [networkSearchQuery, setNetworkSearchQuery] = useState("");
  const [findPeopleSearchQuery, setFindPeopleSearchQuery] = useState("");

  // User inbox messages (one-way from Admin / Super-Admin)
  const [inboxMessages, setInboxMessages] = useState([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  const navigate = useNavigate();
  const feedStartRef = useRef(null);

  // Function to change view
  const changeView = (view) => {
    setSearchParams({ view });
  };

  // Scroll to feed start function
  const scrollToFeedStart = () => {
    // Scroll the main window to the feed start position
    if (feedStartRef.current) {
      feedStartRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  useEffect(() => {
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

    fetchSuggestedUsers();
  }, []);

  // follow request
  const handleFollow = async (targetUserId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/follow-request`,
        { targetUserId }, // ensure this is an object with a key called targetUserId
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

  // show the profile details of the user logged in
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const { FirstName, LastName, profileImage, Bio, bio } = response.data.user;
        setFirstName(FirstName);
        setLastName(LastName);
        setProfileImage(profileImage);
        setBio(Bio || bio || "");
      } catch (err) {
        console.error("Failed to fetch profile info:", err);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    // Fetch all posts to show in feed (Unified Feed)
    const fetchAllPosts = async () => {
      setPostsLoading(true);
      setPostsError("");
      try {
        const token = localStorage.getItem("authToken");
        const headers = { Authorization: `Bearer ${token}` };

        const [postsRes, jobsRes, eventsRes, storiesRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_USER_API_URL}/view/others`, { headers }),
          axios.get(`${import.meta.env.VITE_USER_API_URL}/view/admin/jobs`, { headers }),
          axios.get(`${import.meta.env.VITE_USER_API_URL}/admin-events`, { headers }),
          axios.get(`${import.meta.env.VITE_USER_API_URL}/admin-stories`, { headers }),
        ]);

        // Process User Posts
        // Ensure user posts have a default type if missing
        const userPosts = (postsRes.data || []).map((post) => ({
          ...post,
          _isAdmin: false,
        }));

        // Process Admin Jobs
        const adminJobsData = (jobsRes.data.jobs || []).map((job) => ({
          ...job,
          postType: "job",
          _isAdmin: true,
          _bannerTitle: "Career Announcements",
          _headerIcon: "/images/Techno_logo.png",
        }));

        // Process Admin Events
        const adminEventsData = (eventsRes.data.events || []).map((event) => ({
          ...event,
          postType: "event",
          _isAdmin: true,
          _bannerTitle: "Campus Calendar",
          _headerIcon: "/images/Techno_logo.png",
          adminProfile: event.adminProfile || {
            FirstName: event.adminFirstName || event.FirstName || "",
            LastName: event.adminLastName || event.LastName || "",
            ProfileImage: event.adminProfileImage || event.ProfileImage || "",
          },
        }));

        // Process Admin Stories
        const adminStoriesData = (storiesRes.data.stories || []).map((story) => ({
          ...story,
          postType: "story",
          _isAdmin: true,
          _bannerTitle: "Spotlight",
          _headerIcon: "/images/Techno_logo.png",
          title: story.title || story.heading || "Untitled Story",
          description: story.description || story.body || story.content || "",
          adminProfile: story.adminProfile || {
            FirstName: story.adminFirstName || story.FirstName || "",
            LastName: story.adminLastName || story.LastName || "",
            ProfileImage: story.adminProfileImage || story.ProfileImage || "",
          },
        }));

        // Merge and Sort
        const unified = [
          ...userPosts,
          ...adminJobsData,
          ...adminEventsData,
          ...adminStoriesData,
        ];
        unified.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        setPosts(unified);
      } catch (err) {
        setPostsError("Failed to load feed.");
        console.error(err);
      } finally {
        setPostsLoading(false);
      }
    };

    fetchAllPosts();
  }, []);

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

  // Register user with socket on mount (and reconnect) and fetch inbox messages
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
    return () => {
      socket.off("connect", registerRoom);
      socket.off("newAdminMessage", handleNewAdminMessage);
      socket.off("newBatchMessageReply", handleNewBatchMessageReply);
    };
  }, [socket]);

  // Always refresh inbox messages when user opens the Messages view
  useEffect(() => {
    if (currentView === "messages") {
      fetchInboxMessages();
    }
  }, [currentView]);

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
      window.dispatchEvent(new Event("adminMessagesUpdated"));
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
      window.dispatchEvent(new Event("adminMessagesUpdated"));
    } catch (err) {
      console.error("Failed to mark all messages read:", err);
    }
  };

  // ✅ WebSocket listener for new posts
  useEffect(() => {

    socket.on("newPost", (post) => {
      setPosts((prevPosts) => {
        // Check if the post already exists in the feed
        const exists = prevPosts.some((p) => p._id === post._id);
        if (exists) {
          return prevPosts; // If it exists, do not add it again
        }
        return [post, ...prevPosts]; // Add new post to the top of the feed
      });
    });

    socket.on("new_job", (job) => {
      const formattedJob = {
        ...job,
        postType: "job",
        _isAdmin: true,
        _bannerTitle: "Career Announcements",
        _headerIcon: "/images/Techno_logo.png",
      };
      setPosts((prevPosts) => [formattedJob, ...prevPosts]);
    });

    socket.on("new_event", (event) => {
      const formattedEvent = {
        ...event,
        postType: "event",
        _isAdmin: true,
        _bannerTitle: "Campus Calendar",
        _headerIcon: "/images/Techno_logo.png",
        adminProfile: {
          FirstName: "Techno",
          LastName: "Admin",
          ProfileImage: "/images/Techno_logo.png"
        },
      };
      setPosts((prevPosts) => [formattedEvent, ...prevPosts]);
    });

    socket.on("new_story", (story) => {
      const formattedStory = {
        ...story,
        postType: "story",
        _isAdmin: true,
        _bannerTitle: "Spotlight",
        _headerIcon: "/images/Techno_logo.png",
        title: story.title || story.heading || "Untitled Story",
        description: story.description || story.body || story.content || "",
        adminProfile: {
          FirstName: "Techno",
          LastName: "Admin",
          ProfileImage: "/images/Techno_logo.png"
        },
      };
      setPosts((prevPosts) => [formattedStory, ...prevPosts]);
    });

    socket.on("postDeleted", (deletedPostId) => {
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedPostId));
      setMyPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedPostId));
      setSavedPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedPostId));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter((p) => p._id !== deletedPostId) : null
      );
    });

    socket.on("userDeleted", (deletedUserId) => {
      const filterFunc = (p) => {
        const pUserId = p.userId?._id || p.userId;
        return String(pUserId) !== String(deletedUserId);
      };
      setPosts((prevPosts) => prevPosts.filter(filterFunc));
      setMyPosts((prevPosts) => prevPosts.filter(filterFunc));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter(filterFunc) : null
      );
    });

    socket.on("postEdited", (editedPost) => {
      const updateFunc = (p) => (p._id === editedPost._id ? editedPost : p);
      setPosts((prevPosts) => prevPosts.map(updateFunc));
      setMyPosts((prevPosts) => prevPosts.map(updateFunc));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.map(updateFunc) : null
      );
    });

    socket.on("jobDeleted", (deletedJobId) => {
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedJobId));
      setJobPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedJobId));
      setSavedPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedJobId));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter((p) => p._id !== deletedJobId) : null
      );
    });

    socket.on("jobEdited", (editedJob) => {
      const formattedJob = {
        ...editedJob,
        postType: "job",
        _isAdmin: true,
        _bannerTitle: "Career Announcements",
        _headerIcon: "/images/Techno_logo.png",
      };
      const updateFunc = (p) => (p._id === editedJob._id ? formattedJob : p);
      setPosts((prevPosts) => prevPosts.map(updateFunc));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.map(updateFunc) : null
      );
    });

    socket.on("eventDeleted", (deletedEventId) => {
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedEventId));
      setEventPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedEventId));
      setSavedPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedEventId));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter((p) => p._id !== deletedEventId) : null
      );
    });

    socket.on("eventEdited", (editedEvent) => {
      const formattedEvent = {
        ...editedEvent,
        postType: "event",
        _isAdmin: true,
        _bannerTitle: "Campus Calendar",
        _headerIcon: "/images/Techno_logo.png",
        adminProfile: editedEvent.adminProfile || {
          FirstName: "Techno",
          LastName: "Admin",
          ProfileImage: "/images/Techno_logo.png"
        },
      };
      const updateFunc = (p) => (p._id === editedEvent._id ? formattedEvent : p);
      setPosts((prevPosts) => prevPosts.map(updateFunc));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.map(updateFunc) : null
      );
    });

    socket.on("storyDeleted", (deletedStoryId) => {
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedStoryId));
      setSavedPosts((prevPosts) => prevPosts.filter((p) => p._id !== deletedStoryId));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter((p) => p._id !== deletedStoryId) : null
      );
    });

    socket.on("announcementDeleted", (id) => {
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== id));
      setSavedPosts((prevPosts) => prevPosts.filter((p) => p._id !== id));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.filter((p) => p._id !== id) : null
      );
    });

    socket.on("storyEdited", (editedStory) => {
      const formattedStory = {
        ...editedStory,
        postType: "story",
        _isAdmin: true,
        _bannerTitle: "Spotlight",
        _headerIcon: "/images/Techno_logo.png",
        title: editedStory.title || editedStory.heading || "Untitled Story",
        description: editedStory.description || editedStory.body || editedStory.content || "",
        adminProfile: {
          FirstName: "Techno",
          LastName: "Admin",
          ProfileImage: "/images/Techno_logo.png"
        },
      };
      const updateFunc = (p) => (p._id === editedStory._id ? formattedStory : p);
      setPosts((prevPosts) => prevPosts.map(updateFunc));
      setFilteredPosts((prevPosts) =>
        prevPosts ? prevPosts.map(updateFunc) : null
      );
    });

    // Clean up
    return () => {
      socket.off("newPost");
      socket.off("new_job");
      socket.off("new_event");
      socket.off("new_story");
      socket.off("postDeleted");
      socket.off("userDeleted");
      socket.off("postEdited");
      socket.off("jobDeleted");
      socket.off("jobEdited");
      socket.off("eventDeleted");
      socket.off("eventEdited");
      socket.off("storyDeleted");
      socket.off("storyEdited");
      socket.off("announcementDeleted");
    };
  }, [socket]);

  // Fetch saved posts when view changes to saved-posts
  useEffect(() => {
    if (currentView === "saved-posts") {
      const fetchSavedPosts = async () => {
        setSavedPostsLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const response = await axios.get(
            `${import.meta.env.VITE_USER_API_URL}/user/saved/posts`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          const processedSavedPosts = (response.data || []).map(post => {
            if (post._postType === 'adminJob') {
              return {
                ...post,
                postType: "job",
                _isAdmin: true,
                _bannerTitle: "Career Announcements",
                _headerIcon: "/images/Techno_logo.png"
              };
            } else if (post._postType === 'adminEvent') {
              return {
                ...post,
                postType: "event",
                _isAdmin: true,
                _bannerTitle: "Campus Calendar",
                _headerIcon: "/images/Techno_logo.png"
              };
            } else if (post._postType === 'adminStory') {
              return {
                ...post,
                postType: "story",
                _isAdmin: true,
                _bannerTitle: "Spotlight",
                _headerIcon: "/images/Techno_logo.png"
              };
            }
            return {
              ...post,
              _isAdmin: false,
            };
          });

          setSavedPosts(processedSavedPosts);
        } catch (err) {
          console.error("Failed to fetch saved posts:", err);
          setSavedPosts([]);
        } finally {
          setSavedPostsLoading(false);
        }
      };
      fetchSavedPosts();
    }
  }, [currentView]);

  // Fetch user activities when view changes to activities
  useEffect(() => {
    if (currentView === "activities") {
      const fetchActivities = async () => {
        setActivitiesLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const response = await axios.get(
            `${import.meta.env.VITE_USER_API_URL}/user/activities`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          const processedActivities = (response.data || []).map(post => {
            if (post._postType === 'adminJob') {
              return {
                ...post,
                postType: "job",
                _isAdmin: true,
                _bannerTitle: "Career Announcements",
                _headerIcon: "/images/Techno_logo.png"
              };
            } else if (post._postType === 'adminEvent') {
              return {
                ...post,
                postType: "event",
                _isAdmin: true,
                _bannerTitle: "Campus Calendar",
                _headerIcon: "/images/Techno_logo.png"
              };
            } else if (post._postType === 'adminStory') {
              return {
                ...post,
                postType: "story",
                _isAdmin: true,
                _bannerTitle: "Spotlight",
                _headerIcon: "/images/Techno_logo.png"
              };
            }
            return {
              ...post,
              _isAdmin: false,
            };
          });

          setActivities(processedActivities);
        } catch (err) {
          console.error("Failed to fetch user activities:", err);
          setActivities([]);
        } finally {
          setActivitiesLoading(false);
        }
      };
      fetchActivities();
    }
  }, [currentView]);

  // Fetch events when view changes to events
  useEffect(() => {
    if (currentView === "events") {
      const fetchEvents = async () => {
        setEventPostsLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const [eventPostsRes, adminEventsRes] = await Promise.all([
            axios.get(`${import.meta.env.VITE_USER_API_URL}/user/event/posts`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${import.meta.env.VITE_USER_API_URL}/admin-events`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);

          const adminEvents = (adminEventsRes.data.events || []).map(event => ({
            ...event,
            postType: "event",
            _isAdmin: true,
            _bannerTitle: "Campus Calendar",
            _headerIcon: "/images/Techno_logo.png",
            adminProfile: event.adminProfile || {
              FirstName: event.adminFirstName || event.FirstName || "",
              LastName: event.adminLastName || event.LastName || "",
              ProfileImage: event.adminProfileImage || event.ProfileImage || "",
            },
          }));

          const userEvents = (eventPostsRes.data || []).map(event => ({
            ...event,
            _isAdmin: false
          }));

          const allEvents = [
            ...adminEvents,
            ...userEvents,
          ];
          setEventPosts(allEvents);
        } catch (err) {
          console.error("Failed to fetch events:", err);
          setEventPosts([]);
        } finally {
          setEventPostsLoading(false);
        }
      };
      fetchEvents();
    }
  }, [currentView]);

  // Fetch jobs when view changes to jobs
  useEffect(() => {
    if (currentView === "jobs") {
      const fetchJobs = async () => {
        setJobPostsLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const [jobPostsRes, adminJobsRes] = await Promise.all([
            axios.get(`${import.meta.env.VITE_USER_API_URL}/user/job/posts`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${import.meta.env.VITE_USER_API_URL}/view/admin/jobs`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);

          const adminJobs = (adminJobsRes.data.jobs || []).map(job => ({
            ...job,
            postType: "job",
            _isAdmin: true,
            _bannerTitle: "Career Announcements",
            _headerIcon: "/images/Techno_logo.png",
          }));

          const userJobs = (jobPostsRes.data || []).map(job => ({
            ...job,
            _isAdmin: false
          }));

          const allJobs = [
            ...adminJobs,
            ...userJobs,
          ];
          setJobPosts(allJobs);
        } catch (err) {
          console.error("Failed to fetch jobs:", err);
          setJobPosts([]);
        } finally {
          setJobPostsLoading(false);
        }
      };
      fetchJobs();
    }
  }, [currentView]);

  // Fetch my posts when view changes to my-posts
  useEffect(() => {
    if (currentView === "my-posts") {
      const fetchMyPosts = async () => {
        setMyPostsLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const response = await axios.get(
            `${import.meta.env.VITE_USER_API_URL}/view/my/posts`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setMyPosts(response.data || []);
        } catch (err) {
          console.error("Failed to fetch my posts:", err);
          setMyPosts([]);
        } finally {
          setMyPostsLoading(false);
        }
      };
      fetchMyPosts();
    }
  }, [currentView]);

  // Fetch network users when view changes to network
  useEffect(() => {
    if (currentView === "network") {
      const fetchNetworkUsers = async () => {
        setNetworkLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const [followersRes, followingRes] = await Promise.all([
            axios.get(`${import.meta.env.VITE_USER_API_URL}/followers`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(`${import.meta.env.VITE_USER_API_URL}/following`, {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);
          const allConnections = [
            ...(followersRes.data.followers || []),
            ...(followingRes.data.following || []),
          ];
          const uniqueConnections = allConnections.filter(
            (user, index, self) => index === self.findIndex((u) => u._id === user._id)
          );
          setNetworkUsers(uniqueConnections);
        } catch (err) {
          console.error("Failed to fetch network users:", err);
          setNetworkUsers([]);
        } finally {
          setNetworkLoading(false);
        }
      };
      fetchNetworkUsers();
    }
  }, [currentView]);

  // Fetch find people users when view changes to find-people
  useEffect(() => {
    if (currentView === "find-people") {
      const fetchFindPeopleUsers = async () => {
        setFindPeopleLoading(true);
        try {
          const token = localStorage.getItem("authToken");
          const response = await axios.get(
            `${import.meta.env.VITE_USER_API_URL}/all-users`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setFindPeopleUsers(response.data.users || []);
        } catch (err) {
          console.error("Failed to fetch find people users:", err);
          setFindPeopleUsers([]);
        } finally {
          setFindPeopleLoading(false);
        }
      };
      fetchFindPeopleUsers();
    }
  }, [currentView]);

  // Helper to add newly created post to feed immediately
  const handlePostCreate = async (newPost) => {
    setPosts((prevPosts) => {
      // Check if the post already exists in the feed
      const exists = prevPosts.some((p) => p._id === newPost._id);
      if (exists) {
        return prevPosts; // If it exists, do not add it again
      }
      return [newPost, ...prevPosts]; // Add new post to the top of the feed
    });
  };

  const openPostModal = (type = "regular") => {
    setPostType(type);
    setShowPostModal(true);
  };

  const initials = `${firstName?.[0] ?? ""}${lastName?.[0] ?? ""
    }`.toUpperCase();

  // fetching connection stats
  useEffect(() => {
    const fetchConnectionStats = async () => {
      try {
        const token = localStorage.getItem("authToken");

        // Fetch followers (connections)
        const followersRes = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/followers`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Fetch following
        const followingRes = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/following`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setConnectionStats({
          connections: followersRes.data.followers?.length || 0,
          following: followingRes.data.following?.length || 0,
        });
        setConnectionsList(followersRes.data.followers || []);
        setFollowingList(followingRes.data.following || []);
      } catch (err) {
        console.error("Error fetching connection stats:", err);
      }
    };

    fetchConnectionStats();
  }, []);

  const handleRemoveFollower = async (followerId) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/remove-follower`,
        { followerId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Update UI after removal
      setConnectionsList((prev) => prev.filter((u) => u._id !== followerId));
      setConnectionStats((prev) => ({
        ...prev,
        connections: prev.connections - 1,
      }));
    } catch (err) {
      console.error("Failed to remove follower:", err);
    }
  };

  const handleUnfollow = async (followingId) => {
    try {
      const token = localStorage.getItem("authToken");
      await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/unfollow`,
        { followingId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Update UI after unfollow
      setFollowingList((prev) => prev.filter((u) => u._id !== followingId));
      setConnectionStats((prev) => ({
        ...prev,
        following: prev.following - 1,
      }));
    } catch (err) {
      console.error("Failed to unfollow user:", err);
    }
  };

  const handleShowUserPosts = (userId) => {
    setFilteredPosts(posts.filter((post) => post.userId === userId));
    // Clear any post filter
  };

  const handleShowPost = (postId) => {
    const selectedPost = posts.find((post) => post.id === postId);
    setFilteredPosts(selectedPost ? [selectedPost] : []);
  };

  // View content components
  const FeedView = () => (
    <div className="space-y-5 scroll-mt-28" ref={feedStartRef}>
      {/* Admin Announcements */}
      <AdminAnnouncements />

      {/* Direct / Batch Messages from Administration */}
      <AdminMessagesBanner
        messages={inboxMessages}
        onOpenMessages={() => changeView("messages")}
      />

      {/* Create Post Card */}
      <div
        className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 hover:shadow-xl transition-shadow duration-300"
      >
        <div className="flex items-center space-x-3">
          <div className="bg-red-500 rounded-full w-8 h-8 flex items-center justify-center text-white font-semibold uppercase overflow-hidden">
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
          <button
            onClick={() => openPostModal("regular")}
            className="w-full text-left bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-full px-4 py-2.5 border border-gray-200 hover:shadow-inner transition-all duration-300"
          >
            What's on your mind, {firstName}?
          </button>
        </div>

        <div className="flex mt-4 pt-3 border-t border-gray-100 text-sm">
          <button
            onClick={() => openPostModal("event")}
            className="flex items-center justify-center w-1/4 py-1.5 text-gray-700 hover:bg-red-50 rounded transition-colors duration-300"
          >
            <Calendar size={18} className="text-red-500 mr-2" />
            Event
          </button>
          <button
            onClick={() => openPostModal("job")}
            className="flex items-center justify-center w-1/4 py-1.5 text-gray-700 hover:bg-red-50 rounded transition-colors duration-300"
          >
            <Briefcase size={18} className="text-red-500 mr-2" />
            Job
          </button>
          <button
            onClick={() => openPostModal("media")}
            className="flex items-center justify-center w-1/4 py-1.5 text-gray-700 hover:bg-red-50 rounded transition-colors duration-300"
          >
            <Image size={18} className="text-red-500 mr-2" />
            Media
          </button>
        </div>
      </div>
      {/* Posts Feed */}
      <div className="space-y-5">
        {postsLoading ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            </div>
            <p className="text-gray-500 mt-4">Loading posts...</p>
          </div>
        ) : postsError ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 text-center hover:shadow-xl transition-shadow duration-300">
            <p className="text-red-500 font-medium">{postsError}</p>
            <button className="mt-3 text-red-600 text-sm hover:underline">
              Try again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center hover:shadow-xl transition-shadow duration-300">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center shadow-inner">
                <MailPlus size={24} className="text-red-500" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-800">No posts yet</h3>
            <p className="text-gray-500 mt-2">
              Be the first to share something with your alumni network!
            </p>
            <button
              onClick={() => openPostModal("regular")}
              className="mt-4 bg-gradient-to-r from-red-500 to-red-400 hover:from-red-600 hover:to-red-500 text-white py-2 px-6 rounded-lg transition-colors duration-300 shadow-md hover:shadow-lg"
            >
              Create Post
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {(filteredPosts || posts).map((post) => {
              if (post._isAdmin) {
                return (
                  <div
                    key={post._id}
                    className="bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                  >
                    <div className="bg-gradient-to-r from-red-500 to-red-600 py-2 px-5 flex items-center">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                        <img
                          src={post._headerIcon || "/images/Techno_logo.png"}
                          alt="Logo"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h2 className="text-xl font-bold text-white ml-3">
                        {post._bannerTitle}
                      </h2>
                    </div>
                    <div className="p-0">
                      <ErrorBoundary>
                        <PostCard post={post} />
                      </ErrorBoundary>
                    </div>
                  </div>
                );
              }
              return (
                <ErrorBoundary key={post._id}>
                  <PostCard post={post} />
                </ErrorBoundary>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const SavedPostsView = () => (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Saved Posts</h1>
      {savedPostsLoading ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading saved posts...</p>
        </div>
      ) : savedPosts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="text-gray-500">No saved posts yet</div>
        </div>
      ) : (
        <div className="space-y-4">
          {savedPosts.map((post) => {
            if (post._isAdmin) {
              return (
                <div
                  key={post._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-red-500 to-red-600 py-2 px-5 flex items-center">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <img
                        src={post._headerIcon || "/images/Techno_logo.png"}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white ml-3">
                      {post._bannerTitle}
                    </h2>
                  </div>
                  <div className="p-0">
                    <ErrorBoundary>
                      <PostCard post={post} onUnsave={(id) => {
                        setSavedPosts(prev => prev.filter(p => p._id !== id));
                      }} />
                    </ErrorBoundary>
                  </div>
                </div>
              );
            }
            return (
              <ErrorBoundary key={post._id}>
                <PostCard post={post} onUnsave={(id) => {
                  setSavedPosts(prev => prev.filter(p => p._id !== id));
                }} />
              </ErrorBoundary>
            );
          })}
        </div>
      )}
    </div>
  );

  const ActivitiesView = () => (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Activities</h1>
      {activitiesLoading ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading your activities...</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="text-gray-500">No recent likes or comments found</div>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((post) => {
            if (post._isAdmin) {
              return (
                <div
                  key={post._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-red-500 to-red-600 py-2 px-5 flex items-center">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <img
                        src={post._headerIcon || "/images/Techno_logo.png"}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white ml-3">
                      {post._bannerTitle}
                    </h2>
                  </div>
                  <div className="p-0">
                    <ErrorBoundary>
                      <PostCard post={post} />
                    </ErrorBoundary>
                  </div>
                </div>
              );
            }
            return (
              <ErrorBoundary key={post._id}>
                <PostCard post={post} />
              </ErrorBoundary>
            );
          })}
        </div>
      )}
    </div>
  );

  const EventsView = () => (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Events</h1>
      {eventPostsLoading ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading events...</p>
        </div>
      ) : eventPosts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="text-gray-500">No events yet</div>
        </div>
      ) : (
        <div className="space-y-4">
          {eventPosts.map((post) => {
            if (post._isAdmin) {
              return (
                <div
                  key={post._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-red-500 to-red-600 py-2 px-5 flex items-center">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <img
                        src={post._headerIcon || "/images/Techno_logo.png"}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white ml-3">
                      {post._bannerTitle}
                    </h2>
                  </div>
                  <div className="p-0">
                    <ErrorBoundary>
                      <PostCard post={post} />
                    </ErrorBoundary>
                  </div>
                </div>
              );
            }
            return (
              <ErrorBoundary key={post._id}>
                <PostCard post={{ ...post, postType: "event" }} />
              </ErrorBoundary>
            );
          })}
        </div>
      )}
    </div>
  );

  const JobsView = () => (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Jobs</h1>
      {jobPostsLoading ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading jobs...</p>
        </div>
      ) : jobPosts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="text-gray-500">No jobs yet</div>
        </div>
      ) : (
        <div className="space-y-4">
          {jobPosts.map((post) => {
            if (post._isAdmin) {
              return (
                <div
                  key={post._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300 overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-red-500 to-red-600 py-2 px-5 flex items-center">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <img
                        src={post._headerIcon || "/images/Techno_logo.png"}
                        alt="Logo"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h2 className="text-xl font-bold text-white ml-3">
                      {post._bannerTitle}
                    </h2>
                  </div>
                  <div className="p-0">
                    <ErrorBoundary>
                      <PostCard post={post} />
                    </ErrorBoundary>
                  </div>
                </div>
              );
            }
            return (
              <ErrorBoundary key={post._id}>
                <PostCard
                  job={post.jobDetails ? { ...post, ...post.jobDetails } : post}
                />
              </ErrorBoundary>
            );
          })}
        </div>
      )}
    </div>
  );

  const MyPostsView = () => (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Posts</h1>
      {myPostsLoading ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
          </div>
          <p className="text-gray-500 mt-4">Loading your posts...</p>
        </div>
      ) : myPosts.length === 0 ? (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
          <div className="text-gray-500">No posts yet</div>
        </div>
      ) : (
        <div className="space-y-4">
          {myPosts.map((post) => (
            <ErrorBoundary key={post._id}>
              <PostCard post={post} />
            </ErrorBoundary>
          ))}
        </div>
      )}
    </div>
  );

  const NetworkView = () => {
    const filteredUsers = networkUsers.filter(
      (user) =>
        user.FirstName?.toLowerCase().includes(networkSearchQuery.toLowerCase()) ||
        user.LastName?.toLowerCase().includes(networkSearchQuery.toLowerCase())
    );

    return (
      <div className="space-y-5">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2 flex items-center">
            <Users size={24} className="text-red-500 mr-2" />
            My Network
          </h1>
          <p className="text-gray-600 mb-4">
            View and manage your connections and people you follow
          </p>
          <div className="relative">
            <input
              type="text"
              placeholder="Search connections..."
              value={networkSearchQuery}
              onChange={(e) => setNetworkSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          </div>
        </div>
        {networkLoading ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            </div>
            <p className="text-gray-500 mt-4">Loading connections...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No connections yet</p>
            <p className="text-gray-400 text-sm mt-2">
              Visit "Find People" to discover and connect with alumni
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => {
              const userInitials = `${user.FirstName?.[0] || ""}${user.LastName?.[0] || ""}`.toUpperCase();
              return (
                <div
                  key={user._id}
                  className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 hover:shadow-xl transition-shadow flex flex-col h-full"
                >
                  <div className="flex items-start space-x-4 mb-4">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        const targetId = user?._id || user?.id;
                        console.log("Navigating to user:", targetId);
                        if (targetId) window.location.href = `/user-profile/${targetId}`;
                      }}
                      className="w-12 h-12 flex-shrink-0 rounded-full bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center text-white font-semibold text-lg cursor-pointer hover:shadow-md overflow-hidden"
                    >
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={`${user.FirstName} ${user.LastName}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        userInitials
                      )}
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        const targetId = user?._id || user?.id;
                        console.log("Navigating to user:", targetId);
                        if (targetId) window.location.href = `/user-profile/${targetId}`;
                      }}
                    >
                      <h3 className="text-lg font-semibold text-gray-800 hover:text-red-600 truncate">
                        {user.FirstName} {user.LastName}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2">{user.Bio || user.bio || ""}</p>
                    </div>
                  </div>

                  <div className="mt-auto pt-2">
                    {followingIds.has(user._id) || connectionIds.has(user._id) ? (
                      <button
                        disabled
                        className="w-full px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md cursor-not-allowed border border-red-200 flex items-center justify-center"
                      >
                        <UserCheck size={16} className="mr-1.5" />
                        Connected
                      </button>
                    ) : sentRequests.includes(user._id) ? (
                      <button
                        disabled
                        className="w-full px-3 py-1.5 text-sm font-medium text-gray-500 bg-gray-100 rounded-md cursor-not-allowed justify-center"
                      >
                        Requested
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFollow(user._id);
                        }}
                        className="w-full px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors whitespace-nowrap justify-center"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const FindPeopleView = () => {
    const filteredUsers = findPeopleUsers.filter(
      (user) =>
        user.FirstName?.toLowerCase().includes(findPeopleSearchQuery.toLowerCase()) ||
        user.LastName?.toLowerCase().includes(findPeopleSearchQuery.toLowerCase())
    );

    return (
      <div className="space-y-5">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2 flex items-center">
            <UserSearch size={24} className="text-red-500 mr-2" />
            Find People
          </h1>
          <p className="text-gray-600 mb-4">
            Discover and connect with alumni from your network
          </p>
          <div className="relative">
            <input
              type="text"
              placeholder="Search alumni..."
              value={findPeopleSearchQuery}
              onChange={(e) => setFindPeopleSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
          </div>
        </div>
        {findPeopleLoading ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            </div>
            <p className="text-gray-500 mt-4">Loading users...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
            <UserSearch size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">No users found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((user) => {
              const userInitials = `${user.FirstName?.[0] || ""}${user.LastName?.[0] || ""}`.toUpperCase();
              const isConnected = connectionIds.has(user._id) || followingIds.has(user._id);
              return (
                <div
                  key={user._id}
                  className={`bg-white rounded-xl shadow-lg border ${isConnected ? "border-red-200 bg-red-50" : "border-gray-100"
                    } p-4 hover:shadow-xl transition-shadow flex flex-col h-full`}
                >
                  <div className="flex items-start space-x-4 mb-4">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        const targetId = user?._id || user?.id;
                        console.log("Navigating to user:", targetId);
                        if (targetId) window.location.href = `/user-profile/${targetId}`;
                      }}
                      className={`w-12 h-12 flex-shrink-0 rounded-full ${isConnected
                        ? "bg-gradient-to-br from-red-500 to-red-400"
                        : "bg-gradient-to-br from-red-400 to-red-500"
                        } flex items-center justify-center text-white font-semibold text-lg cursor-pointer hover:shadow-md overflow-hidden`}
                    >
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={`${user.FirstName} ${user.LastName}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        userInitials
                      )}
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        const targetId = user?._id || user?.id;
                        console.log("Navigating to user:", targetId);
                        if (targetId) window.location.href = `/user-profile/${targetId}`;
                      }}
                    >
                      <h3
                        className={`text-lg font-semibold ${isConnected ? "text-red-700" : "text-gray-800"
                          } hover:text-red-600 truncate`}
                      >
                        {user.FirstName} {user.LastName}
                      </h3>
                      <p className={`text-sm ${isConnected ? "text-red-600" : "text-gray-500"} line-clamp-2`}>
                        {user.Bio || user.bio || ""}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-2">
                    {followingIds.has(user._id) || connectionIds.has(user._id) ? (
                      <button
                        disabled
                        className="w-full px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-md cursor-not-allowed border border-red-200 flex items-center justify-center"
                      >
                        <UserCheck size={16} className="mr-1.5" />
                        Connected
                      </button>
                    ) : sentRequests.includes(user._id) ? (
                      <button
                        disabled
                        className="w-full px-3 py-1.5 text-sm font-medium text-gray-500 bg-gray-100 rounded-md cursor-not-allowed justify-center"
                      >
                        Requested
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFollow(user._id);
                        }}
                        className="w-full px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors whitespace-nowrap justify-center"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };


  // Render appropriate view
  const renderView = () => {
    switch (currentView) {
      case "saved-posts":
        return <SavedPostsView />;
      case "activities":
        return <ActivitiesView />;
      case "events":
        return <EventsView />;
      case "jobs":
        return <JobsView />;
      case "my-posts":
        return <MyPostsView />;
      case "network":
        return <NetworkView />;
      case "find-people":
        return <FindPeopleView />;
      case "messages":
        return (
          <UserMessagesView
            messages={inboxMessages}
            loading={inboxLoading}
            onMarkRead={handleMarkMessageRead}
            onMarkAllRead={handleMarkAllMessagesRead}
            onRefresh={fetchInboxMessages}
            onSendReply={handleSendReply}
          />
        );
      default:
        return <FeedView />;
    }
  };

  return (
    <>
      <Header
        onUserClick={handleShowUserPosts}
        onPostClick={handleShowPost}
        onViewChange={changeView}
        currentView={currentView}
        onLogoClick={scrollToFeedStart}
      />
      <div className="bg-gra-gray-50 min-h-screen font-sans">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col lg:flex-row py-6 gap-6">
            {/* Left Sidebar - Sticky */}
            <div className="w-full lg:w-80 flex-shrink-0">
              <div className="lg:sticky lg:top-20">
                <ProfileSidebar
                  initials={initials}
                  firstName={firstName}
                  lastName={lastName}
                  profileImage={profileImage}
                  bio={bio}
                  connectionStats={connectionStats}
                  setShowConnectionsPopup={setShowConnectionsPopup}
                  setShowFollowingPopup={setShowFollowingPopup}
                  onViewChange={changeView}
                  currentView={currentView}
                  unreadMessagesCount={inboxMessages.filter((m) => !m.isRead).length}
                />
              </div>
            </div>

            {/* Main Content Area with Transitions */}
            <div className="w-full lg:w-2/4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentView}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  {renderView()}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Sidebar - Sticky */}
            <div className="w-full lg:w-1/4 space-y-5">
              <div className="lg:sticky lg:top-20">
                {/* People You May Know */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-red-50 to-red-50">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                        <Users size={18} className="text-red-500 mr-2" />
                        People You Know
                      </h3>
                      <button
                        onClick={() => navigate("/network")}
                        className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
                      >
                        View All
                      </button>
                    </div>
                  </div>
                  <div className="divide-y divide-gray-100">
                    {suggestedUsers.slice(0, 5).map((user) => {
                      const isRequested = sentRequests.includes(user._id);
                      const isConnected =
                        connectionIds.has(user._id) || followingIds.has(user._id);
                      const isInConnectionsList = connectionsList.some(
                        (conn) => conn._id === user._id
                      );
                      const isInFollowingList = followingList.some(
                        (follow) => follow._id === user._id
                      );

                      return (
                        <div
                          key={user._id}
                          className="p-4 flex items-center hover:bg-gray-50 transition-colors duration-300"
                        >
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              const targetId = user?._id || user?.id;
                              if (targetId) window.location.href = `/user-profile/${targetId}`;
                            }}
                            className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center text-white font-semibold text-lg mr-3 overflow-hidden cursor-pointer flex-shrink-0"
                          >
                            {user.profileImage ? (
                              <img
                                src={user.profileImage}
                                alt="Profile"
                                className="w-10 h-10 object-cover rounded-full"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <>
                                {user.FirstName?.[0]}
                                {user.LastName?.[0]}
                              </>
                            )}
                          </div>
                          <div
                            className="flex-1 min-w-0 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              const targetId = user?._id || user?.id;
                              if (targetId) window.location.href = `/user-profile/${targetId}`;
                            }}
                          >
                            <h4 className="font-medium text-gray-800 truncate hover:text-red-600 transition-colors">
                              {user.FirstName} {user.LastName}
                            </h4>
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleFollow(user._id);
                                }}
                                className="px-3 py-1.5 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors duration-300"
                              >
                                Connect
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add popups at the end, before PostModal */}
      {showConnectionsPopup && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <UserCheck size={20} className="text-red-500 mr-2" />
                My Connections
              </h3>
              <button
                onClick={() => setShowConnectionsPopup(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-4rem)]">
              {connectionsList.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  No connections yet.
                </p>
              ) : (
                connectionsList.map((user) => (
                  <div key={user._id} className="flex items-center mb-3">
                    <div
                      onClick={() => {
                        const targetId = user?._id || user?.id;
                        if (targetId) {
                          navigate(`/user-profile/${targetId}`);
                          setShowConnectionsPopup(false);
                        }
                      }}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-400 text-white flex items-center justify-center text-base font-semibold mr-3 overflow-hidden cursor-pointer hover:shadow-md">
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt="Profile"
                          className="w-10 h-10 object-cover rounded-full"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <>
                          {user.FirstName?.[0]}
                          {user.LastName?.[0]}
                        </>
                      )}
                    </div>
                    <span
                      onClick={() => {
                        const targetId = user?._id || user?.id;
                        if (targetId) {
                          navigate(`/user-profile/${targetId}`);
                          setShowConnectionsPopup(false);
                        }
                      }}
                      className="text-gray-800 font-medium cursor-pointer hover:text-red-600">
                      {user.FirstName} {user.LastName}
                    </span>
                    <button
                      onClick={() => handleRemoveFollower(user._id)}
                      className="ml-auto px-3 py-1 text-red-600 text-xs font-medium border border-red-200 rounded-md hover:bg-red-50 transition-colors duration-300"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showFollowingPopup && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <UserPlus size={20} className="text-red-500 mr-2" />
                Following
              </h3>

              <button
                onClick={() => setShowFollowingPopup(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[calc(80vh-4rem)]">
              {followingList.length === 0 ? (
                <p className="text-gray-500 text-center py-4">
                  Not following anyone yet.
                </p>
              ) : (
                followingList.map((user) => (
                  <div key={user._id} className="flex items-center mb-3">
                    <div
                      onClick={() => {
                        const targetId = user?._id || user?.id;
                        if (targetId) {
                          navigate(`/user-profile/${targetId}`);
                          setShowFollowingPopup(false);
                        }
                      }}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-red-500 text-white flex items-center justify-center text-base font-semibold mr-3 overflow-hidden cursor-pointer hover:shadow-md">
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt="Profile"
                          className="w-10 h-10 object-cover rounded-full"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <>
                          {user.FirstName?.[0]}
                          {user.LastName?.[0]}
                        </>
                      )}
                    </div>
                    <span
                      onClick={() => {
                        const targetId = user?._id || user?.id;
                        if (targetId) {
                          navigate(`/user-profile/${targetId}`);
                          setShowFollowingPopup(false);
                        }
                      }}
                      className="text-gray-800 font-medium cursor-pointer hover:text-red-600">
                      {user.FirstName} {user.LastName}
                    </span>
                    <button
                      onClick={() => handleUnfollow(user._id)}
                      className="ml-auto px-3 py-1 text-red-600 text-xs font-medium border border-red-200 rounded-md hover:bg-red-50 transition-colors duration-300"
                    >
                      Unfollow
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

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

export default MainLayout;
