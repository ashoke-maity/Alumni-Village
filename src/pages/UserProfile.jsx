import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../apis/axios";
import Header from "../components/layout/Header";
import { UserPlus, UserCheck, Mail, Phone, Briefcase, GraduationCap, MapPin, CalendarDays, LinkIcon, BookOpen, Grid, List, Info, X, Users, Lock, MessageSquare } from "lucide-react";
import PostCard from "../components/Home/PostCard";
import MobilePostCard from "../components/mobile/PostCard";

function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [currentUserData, setCurrentUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [sendingRequest, setSendingRequest] = useState(false);
  const [userPosts, setUserPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsLocked, setPostsLocked] = useState(false);
  const [postsError, setPostsError] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeTab, setActiveTab] = useState("posts");
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      setActiveTab("posts"); // Reset tab to posts when navigating to a new profile
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          navigate("/");
          return;
        }

        // Get profile data of the user we're viewing
        const profileResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Get current user data to check connections
        const currentUserResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Get connection status
        const connectionStatusResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/connection-status/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setProfileData(profileResponse.data.user);
        setCurrentUserData(currentUserResponse.data.user);
        setIsFollowing(Boolean(connectionStatusResponse.data.isFollowing));
        setHasPendingRequest(Boolean(connectionStatusResponse.data.hasPendingRequest));
        setIsConnected(Boolean(connectionStatusResponse.data.isConnected));
        setLoading(false);
      } catch (err) {
        console.error("Error fetching profile data:", err);
        setError("Failed to load profile data. Please try again later.");
        setLoading(false);
      }
    };

    // Fetch user's posts (only unlocked when connected or own profile)
    const fetchUserPosts = async () => {
      setPostsLoading(true);
      setPostsError(null);
      setPostsLocked(false);
      try {
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/posts/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setUserPosts(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        if (err?.response?.status === 403 && err?.response?.data?.locked) {
          setPostsLocked(true);
          setUserPosts([]);
        } else {
          setPostsError("Failed to load posts.");
        }
      } finally {
        setPostsLoading(false);
      }
    };

    fetchProfileData();
    fetchUserPosts();
  }, [userId, navigate]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleConnect = async () => {
    try {
      setSendingRequest(true);
      const token = localStorage.getItem("authToken");
      const response = await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/follow-request`,
        { targetUserId: userId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.status === 1) {
        setHasPendingRequest(true);
      }
      setSendingRequest(false);
    } catch (error) {
      console.error("Failed to send connection request", error);
      setSendingRequest(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
            <div className="text-red-500 text-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 mx-auto"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h2 className="text-xl font-semibold mt-2">Error</h2>
            </div>
            <p className="text-gray-600 text-center">{error}</p>
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors border border-gray-300 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                Go Back
              </button>
              <button
                onClick={() => navigate("/network")}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              >
                Back to Network
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!profileData) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
            <div className="text-yellow-500 text-center mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 mx-auto"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h2 className="text-xl font-semibold mt-2">User Not Found</h2>
            </div>
            <p className="text-gray-600 text-center">
              The profile you're looking for doesn't exist or has been removed.
            </p>
            <div className="mt-6 flex justify-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors border border-gray-300 flex items-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                Go Back
              </button>
              <button
                onClick={() => navigate("/network")}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              >
                Back to Network
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const initials = `${profileData.FirstName?.[0] ?? ""}${profileData.LastName?.[0] ?? ""
    }`.toUpperCase();

  const isOwnProfile = currentUserData && profileData && currentUserData._id === profileData._id;

  const UserListModal = ({ title, users, onClose }) => {
    if (!users) return null;

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
        <div
          className="bg-white rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col shadow-xl animate-in fade-in zoom-in duration-200"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
          <div className="overflow-y-auto p-4 space-y-2">
            {users.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No users found</p>
              </div>
            ) : (
              users.map((user) => (
                <div
                  key={user._id || user}
                  onClick={() => {
                    onClose();
                    navigate(`/user-profile/${user._id || user}`);
                  }}
                  className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-100">
                    {user.profileImage ? (
                      <img
                        src={user.profileImage}
                        alt={`${user.FirstName} ${user.LastName}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.style.display = 'none';
                          e.target.parentNode.classList.add('flex', 'items-center', 'justify-center', 'bg-red-500', 'text-white');
                          e.target.parentNode.innerText = (user.FirstName?.[0] || 'U').toUpperCase();
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-500 to-red-600 text-white font-bold text-sm">
                        {(user.FirstName?.[0] || "U").toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate group-hover:text-red-600 transition-colors">
                      {user.FirstName ? `${user.FirstName} ${user.LastName}` : "Unknown User"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user.bio || user.Email || "Alumni"}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <Header />
      {/* ... main content ... */}

      {/* Modals */}
      {showFollowersModal && (
        <UserListModal
          title="Followers"
          users={profileData.Followers}
          onClose={() => setShowFollowersModal(false)}
        />
      )}
      {showFollowingModal && (
        <UserListModal
          title="Following"
          users={profileData.Following}
          onClose={() => setShowFollowingModal(false)}
        />
      )}

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-md shadow-sm hover:bg-gray-100 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back
          </button>

          {/* Profile Header - Instagram style */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
            <div className="flex flex-col md:flex-row md:items-center md:space-x-8 gap-6">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {profileData.profileImage ? (
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-white shadow-md overflow-hidden">
                    <img
                      src={profileData.profileImage}
                      alt={`${profileData.FirstName} ${profileData.LastName}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={(e) => {
                        console.error("Profile image failed to load:", profileData.profileImage);
                        e.target.onerror = null;
                        e.target.parentNode.innerHTML = `<div class="w-full h-full rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold text-4xl">${initials}</div>`;
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold text-4xl border-4 border-white shadow-md">
                    {initials}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-col gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-bold text-gray-900">
                        {profileData.FirstName} {profileData.LastName}
                      </h1>
                    </div>
                    <p className="text-gray-600 capitalize">{profileData.collegeStatus || "Alumni"}</p>

                    {/* Stats - Moved above Bio */}
                    <div className="flex items-center gap-6 text-sm text-gray-700 py-2">
                      <button
                        onClick={() => setShowFollowersModal(true)}
                        className="flex items-center gap-1 hover:text-red-600 transition-colors"
                      >
                        <Users size={16} className="text-gray-500" />
                        <span className="font-semibold text-gray-900">{profileData.Followers?.length || 0}</span>
                        <span>Followers</span>
                      </button>
                      <button
                        onClick={() => setShowFollowingModal(true)}
                        className="flex items-center gap-1 hover:text-red-600 transition-colors"
                      >
                        <Users size={16} className="text-gray-500" />
                        <span className="font-semibold text-gray-900">{profileData.Following?.length || 0}</span>
                        <span>Following</span>
                      </button>
                      {profileData.Location && (
                        <div className="flex items-center gap-1 text-gray-600">
                          <MapPin size={16} className="text-gray-500" />
                          <span>{profileData.Location}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{profileData.Bio || profileData.bio}</p>

                    {/* Additional Details */}
                    <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                      {(profileData.startingYear || profileData.yearOfAdmission) && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays size={16} className="text-gray-400" />
                          <span>Admitted in {profileData.startingYear || profileData.yearOfAdmission}</span>
                        </div>
                      )}
                      {profileData.yearOfPassout && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <GraduationCap size={16} className="text-gray-400" />
                          <span>Class of {profileData.yearOfPassout}</span>
                        </div>
                      )}
                      {(profileData.department || profileData.specialization) && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Briefcase size={16} className="text-gray-400" />
                          <span>
                            {profileData.department}
                            {profileData.department && profileData.specialization ? " - " : ""}
                            {profileData.specialization}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Connect & Message Buttons */}
                  {!isOwnProfile && (
                    <div className="flex flex-wrap items-center gap-3">
                      {isConnected ? (
                        <button
                          disabled
                          className="w-full md:w-auto px-6 py-2 flex items-center justify-center text-red-600 bg-red-50 rounded-md border border-red-200 font-medium"
                        >
                          <UserCheck size={18} className="mr-2" />
                          Connected
                        </button>
                      ) : hasPendingRequest ? (
                        <button
                          disabled
                          className="w-full md:w-auto px-6 py-2 flex items-center justify-center text-gray-600 bg-gray-100 rounded-md font-medium"
                        >
                          Requested
                        </button>
                      ) : (
                        <button
                          onClick={handleConnect}
                          disabled={sendingRequest}
                          className="w-full md:w-auto px-6 py-2 flex items-center justify-center text-white bg-red-500 hover:bg-red-600 rounded-md transition-colors font-medium shadow-sm cursor-pointer"
                        >
                          {sendingRequest ? (
                            <span className="flex items-center">
                              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                              Connecting...
                            </span>
                          ) : (
                            <>
                              <UserPlus size={18} className="mr-2" />
                              Connect
                            </>
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => navigate(`/home?view=messages&chat=${userId}`)}
                        className="w-full md:w-auto px-5 py-2 flex items-center justify-center text-gray-700 bg-white hover:bg-gray-50 border border-gray-300 rounded-md transition-colors font-medium shadow-sm cursor-pointer"
                      >
                        <MessageSquare size={17} className="mr-2 text-red-500" />
                        Message
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>


          {/* Tabs Navigation */}
          <div className="border-t border-gray-200">
            <div className="flex justify-center">
              <button
                onClick={() => setActiveTab("posts")}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-t-2 transition-colors cursor-pointer ${activeTab === "posts"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
              >
                <Grid size={18} />
                <span>Posts</span>
              </button>
              <button
                onClick={() => setActiveTab("info")}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium border-t-2 transition-colors cursor-pointer ${activeTab === "info"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
              >
                <Info size={18} />
                <span>Info</span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="max-w-5xl mx-auto px-4 pb-8">
            {activeTab === "posts" && (
              <div className="space-y-4">
                {postsLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
                  </div>
                ) : postsLocked && !isOwnProfile ? (
                  <div className="text-center py-12">
                    <div className="border-2 border-dashed border-gray-200 bg-white rounded-2xl p-10 max-w-md mx-auto space-y-3">
                      <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
                        <Lock size={22} />
                      </div>
                      <h3 className="text-base font-bold text-gray-900">
                        Posts are hidden until connected
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        You can view {profileData.FirstName}&rsquo;s profile info right away, but you need an accepted connection to view their posts.
                      </p>
                      {!hasPendingRequest && !isConnected && (
                        <button
                          type="button"
                          onClick={handleConnect}
                          disabled={sendingRequest}
                          className="mt-2 inline-flex items-center px-5 py-2 rounded-lg text-xs font-semibold text-white bg-red-500 hover:bg-red-600 cursor-pointer"
                        >
                          <UserPlus size={14} className="mr-1.5" /> Connect with {profileData.FirstName}
                        </button>
                      )}
                    </div>
                  </div>
                ) : userPosts.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="border-2 border-dashed border-gray-200 rounded-lg p-12 inline-block">
                      <Grid size={48} className="text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No posts yet</p>
                    </div>
                  </div>
                ) : (
                  <div className="max-w-2xl mx-auto space-y-6">
                    {userPosts.map((post) =>
                      isMobile ? (
                        <MobilePostCard key={post._id} post={post} enableCommentAvatarFallback />
                      ) : (
                        <PostCard key={post._id} post={post} />
                      )
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "info" && (
              <div className="space-y-6 max-w-3xl mx-auto">
                {/* College Information */}
                {profileData.collegeName && (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">College Information</h2>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <BookOpen size={18} className="text-gray-400 mr-3 mt-0.5" />
                        <div>
                          <p className="text-gray-800">{profileData.collegeName}</p>
                          <p className="text-xs text-gray-500">College</p>
                        </div>
                      </div>
                      {profileData.collegeStatus && (
                        <div className="flex items-center">
                          <GraduationCap size={18} className="text-gray-400 mr-3" />
                          <div>
                            <p className="text-gray-800 capitalize">{profileData.collegeStatus}</p>
                            <p className="text-xs text-gray-500">Status</p>
                          </div>
                        </div>
                      )}
                      {profileData.collegeStatus === "student" && profileData.startingYear && (
                        <div className="flex items-center">
                          <CalendarDays size={18} className="text-gray-400 mr-3" />
                          <div>
                            <p className="text-gray-800">{profileData.startingYear}</p>
                            <p className="text-xs text-gray-500">Starting Year</p>
                          </div>
                        </div>
                      )}
                      {profileData.collegeStatus === "student" && profileData.department && (
                        <div className="flex items-start">
                          <Briefcase size={18} className="text-gray-400 mr-3 mt-0.5" />
                          <div>
                            <p className="text-gray-800">{profileData.department}</p>
                            <p className="text-xs text-gray-500">Department</p>
                          </div>
                        </div>
                      )}
                      {profileData.collegeStatus !== "faculty" && profileData.yearOfPassout && (
                        <div className="flex items-center">
                          <CalendarDays size={18} className="text-gray-400 mr-3" />
                          <div>
                            <p className="text-gray-800">{profileData.yearOfPassout}</p>
                            <p className="text-xs text-gray-500">Year of Passout</p>
                          </div>
                        </div>
                      )}
                      {profileData.collegeStatus === "faculty" && profileData.dateOfJoining && (
                        <div className="flex items-center">
                          <CalendarDays size={18} className="text-gray-400 mr-3" />
                          <div>
                            <p className="text-gray-800">{new Date(profileData.dateOfJoining).toLocaleDateString()}</p>
                            <p className="text-xs text-gray-500">Date of Joining</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Education */}
                {profileData.Education && profileData.Education.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Education</h2>
                    <div className="space-y-5">
                      {profileData.Education.map((edu, index) => (
                        <div key={index} className="border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                          <div className="flex items-start">
                            <GraduationCap size={18} className="text-gray-400 mr-3 mt-1" />
                            <div>
                              <p className="font-medium text-gray-800">{edu.school}</p>
                              <p className="text-sm text-gray-600">{edu.degree}</p>
                              {edu.fieldOfStudy && <p className="text-sm text-gray-600">{edu.fieldOfStudy}</p>}
                              {edu.startYear && edu.endYear && (
                                <p className="text-xs text-gray-500 mt-1 flex items-center">
                                  <CalendarDays size={14} className="mr-1" />
                                  {edu.startYear} - {edu.endYear}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience */}
                {profileData.Experience && profileData.Experience.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Experience</h2>
                    <div className="space-y-6">
                      {profileData.Experience.map((exp, index) => (
                        <div key={index} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                          <div className="flex">
                            <Briefcase size={18} className="text-gray-400 mr-3 mt-1" />
                            <div className="flex-1">
                              <h3 className="font-medium text-gray-800">{exp.title}</h3>
                              <p className="text-sm text-gray-600">{exp.company}</p>
                              {exp.location && (
                                <p className="text-sm text-gray-500">
                                  <span className="flex items-center text-xs mt-1">
                                    <MapPin size={14} className="mr-1" /> {exp.location}
                                  </span>
                                </p>
                              )}
                              {exp.startDate && (
                                <p className="text-xs text-gray-500 mt-1 flex items-center">
                                  <CalendarDays size={14} className="mr-1" />
                                  {exp.startDate} - {exp.endDate || "Present"}
                                </p>
                              )}
                              {exp.description && <p className="text-sm text-gray-700 mt-2">{exp.description}</p>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {profileData.Skills && profileData.Skills.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Skills</h2>
                    <div className="flex flex-wrap gap-2">
                      {profileData.Skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-red-50 text-red-700 text-sm rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Links */}
                {profileData.Links && profileData.Links.length > 0 && (
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Links</h2>
                    <div className="space-y-3">
                      {profileData.Links.map((link, index) => (
                        <a
                          key={index}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-red-600 hover:text-red-700"
                        >
                          <LinkIcon size={16} className="mr-2" />
                          {link.title || link.url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default UserProfile;