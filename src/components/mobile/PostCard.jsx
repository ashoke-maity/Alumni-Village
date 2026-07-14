import { React, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Briefcase,
  Heart,
  MessageCircle,
  Bookmark,
  MapPin,
  Clock,
  FileText,
  Maximize2,
  X,
  Trash2,
  Users,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import axios from "../../apis/axios";

function PostCard({ post, job, enableCommentAvatarFallback = true, onUnsave }) {
  const navigate = useNavigate();
  // Determine if we're rendering a job or a regular post
  const data = job || post;

  // Move all hooks to the top, before any return
  const [liked, setLiked] = useState(data?.isLiked || false);
  const [saved, setSaved] = useState(false);
  const [savedCount, setSavedCount] = useState(data?.savedBy?.length || 0);
  const [likeCount, setLikeCount] = useState(data?.likes?.length || 0);
  const [likedUsers, setLikedUsers] = useState(data?.likes || []);
  const [commentVisible, setCommentVisible] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [comments, setComments] = useState(data?.comments?.map(comment => ({
    ...comment,
    userId: {
      _id: comment.userId._id,
      FirstName: comment.userId.FirstName || comment.userDetails?.FirstName,
      LastName: comment.userId.LastName || comment.userDetails?.LastName
    },
    replies: (comment.replies || []).map(reply => ({
      ...reply,
      userId: {
        _id: reply.userId._id,
        FirstName: reply.userId.FirstName || reply.userDetails?.FirstName,
        LastName: reply.userId.LastName || reply.userDetails?.LastName,
        profileImage: reply.userId.profileImage || reply.userDetails?.profileImage
      }
    }))
  })) || []);
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [commentImgErrors, setCommentImgErrors] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyImgErrors, setReplyImgErrors] = useState({});

  if (!data) return null;

  // Format the date for display
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Recently";

      // Simple relative time function
      const now = new Date();
      const diffMs = now - date;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        if (diffHours === 0) {
          const diffMinutes = Math.floor(diffMs / (1000 * 60));
          return `${diffMinutes} min ago`;
        }
        return `${diffHours}h ago`;
      } else if (diffDays < 7) {
        return `${diffDays}d ago`;
      } else {
        return date.toLocaleDateString();
      }
    } catch (error) {
      return "Recently";
    }
  };

  // Get the post type
  const getPostType = () => {
    if (job) return "job";
    if (post?.postType) return post.postType;
    return "regular";
  };

  const postType = getPostType();
  const postDate = formatDate(data.createdAt || data.Date || new Date());

  // Get user/admin information with fallbacks
  let userInfo = data.User || data.userId || {};
  let firstName = userInfo.FirstName || "";
  let lastName = userInfo.LastName || "";
  let profileImage = userInfo.profileImage || userInfo.ProfileImage || null;
  let passoutYear = userInfo.PassoutYear;

  // Determine if this is an admin post (adminJob, adminEvent, adminStory)
  const isAdminPost = ["adminJob", "adminEvent", "adminStory"].includes(data._postType);

  // If admin post, override with admin info (for all admin post types)
  if (isAdminPost) {
    firstName = "";
    lastName = "";
    profileImage = null;
    passoutYear = undefined;
  }
  const initials = !isAdminPost ? `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() || "U" : "";
  const fullName = !isAdminPost
    ? (firstName && lastName ? `${firstName} ${lastName}` : "Anonymous User")
    : "";

  // Check if post is already liked/saved by current user
  useEffect(() => {
    const checkUserInteractions = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) return;

        // First get user info
        const userResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const userId = userResponse.data.user._id;
        setCurrentUserId(userId);

        // Get saved posts to check if this post is saved
        const savedPostsResponse = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/saved/posts`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Check if current post is in saved posts
        let isSaved = savedPostsResponse.data.some(savedPost => savedPost._id === data._id);

        // Also check savedBy array in data if available (redundant check but safe)
        if (!isSaved && data.savedBy) {
          isSaved = data.savedBy.some(id => {
            const saveId = typeof id === 'object' ? id._id : id;
            return String(saveId) === String(userId);
          });
        }
        setSaved(isSaved);

        // Check liked status
        const isLiked = data?.isLiked || (data?.likes && data.likes.some(like => {
          const likeId = typeof like === 'object' ? like._id : like;
          return String(likeId) === String(userId);
        })) || false;
        setLiked(isLiked);
      } catch (err) {
        console.error("Error checking user interactions:", err);
      }
    };
    checkUserInteractions();
  }, [data._id, data.isLiked]);

  // Interaction handlers
  const handleLike = async () => {
    try {
      setIsLoading(true);
      let url;
      if (isAdminPost) {
        let type = "job";
        if (data._postType === "adminEvent") type = "event";
        if (data._postType === "adminStory") type = "story";
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/like/${type}/${data._id}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/like/post/${data._id}`;
      }

      const response = await axios.post(
        url,
        isAdminPost ? {} : { userId: currentUserId },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );

      // Update the like status based on the response
      setLiked(response.data.isLiked);
      setLikeCount(response.data.likeCount);
      setLikedUsers(response.data.likedUsers || []);
    } catch (error) {
      console.error("Error liking post:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleToggleComments = () => {
    setCommentVisible(!commentVisible);
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("authToken");
      let url;

      if (isAdminPost) {
        let type = "job";
        if (data._postType === "adminEvent") type = "event";
        if (data._postType === "adminStory") type = "story";
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/${saved ? "unsave" : "save"}/${type}/${data._id}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/${saved ? "unsave" : "save"}/post/${data._id}`;
      }

      const response = await axios.post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (typeof response.data?.saved !== 'undefined') {
        const newSavedState = response.data.saved;
        setSaved(newSavedState);
        if (typeof response.data?.savedCount !== 'undefined') {
          setSavedCount(response.data.savedCount);
        } else {
          setSavedCount(prev => newSavedState ? prev + 1 : Math.max(0, prev - 1));
        }
        if (!newSavedState && onUnsave) {
          onUnsave(data._id);
        }
      } else if (response.data?.message) {
        const nextSavedState = !saved;
        setSaved(nextSavedState);
        if (typeof response.data?.savedCount !== 'undefined') {
          setSavedCount(response.data.savedCount);
        } else {
          setSavedCount(prev => nextSavedState ? prev + 1 : Math.max(0, prev - 1));
        }
        if (!nextSavedState && onUnsave) {
          onUnsave(data._id);
        }
      }
    } catch (err) {
      if (err.response?.status === 400 && err.response?.data?.message === "Post already saved") {
        setSaved(true);
      } else if (err.response?.status === 400 && err.response?.data?.message === "Post is not saved") {
        setSaved(false);
      } else {
        console.error("Error saving/unsaving post:", err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      setIsLoading(true);
      const token = localStorage.getItem("authToken");
      let url;
      if (isAdminPost) {
        let type = "job";
        if (data._postType === "adminEvent") type = "event";
        if (data._postType === "adminStory") type = "story";
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/comment/${type}/${data._id}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/comment/post/${data._id}`;
      }

      const response = await axios.post(
        url,
        { commentText: newComment.trim() },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data?.comment) {
        const newCommentData = {
          _id: response.data.comment._id,
          text: response.data.comment.text,
          createdAt: response.data.comment.createdAt || new Date().toISOString(),
          userId: {
            _id: currentUserId,
            FirstName: response.data.comment.userDetails?.FirstName || firstName,
            LastName: response.data.comment.userDetails?.LastName || lastName
          }
        };
        setComments((prevComments) => {
          const exists = prevComments.some((c) => String(c._id) === String(newCommentData._id));
          if (exists) return prevComments;
          return [...prevComments, newCommentData];
        });
        setNewComment("");
      } else {
        console.error('Invalid comment response:', response.data);
      }
    } catch (error) {
      console.error("Error adding comment:", error);
      alert(error.response?.data?.message || "Failed to add comment. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    // First find the comment to be deleted for optimistic update
    const commentToDelete = comments.find(comment => comment._id === commentId);
    if (!commentToDelete) return;

    if (!window.confirm("Are you sure you want to delete this comment?")) return;

    try {
      setIsLoading(true);
      const token = localStorage.getItem("authToken");

      let url;
      if (isAdminPost) {
        let type = "job";
        if (data._postType === "adminEvent") type = "event";
        if (data._postType === "adminStory") type = "story";
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/delete/comment/${type}/${data._id}/${commentId}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/delete/comment/${data._id}/${commentId}`;
      }

      // Optimistically update UI
      setComments(prevComments => prevComments.filter(comment => comment._id !== commentId));

      const response = await axios.delete(
        url,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status !== 200) {
        // If deletion failed, revert the optimistic update
        setComments(prevComments => [...prevComments, commentToDelete]);
        throw new Error(response.data?.message || "Failed to delete comment");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      // Show error in a less intrusive way
      const errorMessage = error.response?.data?.message || "Failed to delete comment. Please try again.";
      // Restore the comment in case of error
      setComments(prevComments => [...prevComments, commentToDelete]);
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleReplyInput = (commentId) => {
    if (replyingTo === commentId) {
      setReplyingTo(null);
      setReplyText("");
    } else {
      setReplyingTo(commentId);
      setReplyText("");
    }
  };

  const handleSubmitReply = async (commentId) => {
    if (!replyText.trim()) return;

    try {
      const token = localStorage.getItem("authToken");
      let url;
      if (isAdminPost) {
        let type = "job"; // default
        if (data._postType === "adminEvent") type = "event";
        if (data._postType === "adminStory") type = "story";
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/reply/${type}/${data._id}/${commentId}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/comment/reply/${data._id}/${commentId}`;
      }

      const body = { replyText: replyText.trim() };

      const response = await axios.post(url, body, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.reply) {
        const newReply = {
          _id: response.data.reply._id,
          text: response.data.reply.text,
          createdAt: response.data.reply.createdAt,
          userId: {
            _id: response.data.reply.userId._id,
            FirstName: response.data.reply.userId.FirstName,
            LastName: response.data.reply.userId.LastName,
            profileImage: response.data.reply.userId.profileImage || "",
          },
        };

        setComments((prevComments) =>
          prevComments.map((comment) => {
            if (comment._id !== commentId) return comment;
            const existingReplies = comment.replies || [];
            const exists = existingReplies.some((r) => String(r._id) === String(newReply._id));
            if (exists) return comment;
            return { ...comment, replies: [...existingReplies, newReply] };
          })
        );
        setReplyingTo(null);
        setReplyText("");
      }
    } catch {
      console.error("Failed to post reply.");
      alert("Failed to post reply. Please try again.");
    }
  };

  // Helper to render job details
  const renderJobDetails = () => {
    if (postType !== "job") return null;

    const jobData = data.extraData || data;
    const jobTitle = jobData.jobTitle || "";
    const companyName = jobData.companyName || "";
    const location = jobData.location || "";
    const jobType = jobData.jobType || "";
    const salary = jobData.salary || "";

    return (
      <div className="mt-2 space-y-1 text-sm">
        {jobTitle && companyName && (
          <div className="font-medium">
            {jobTitle} at {companyName}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {location && (
            <div className="flex items-center text-gray-600 text-xs">
              <MapPin size={12} className="mr-1" /> {location}
            </div>
          )}
          {jobType && (
            <div className="flex items-center text-gray-600 text-xs">
              <Briefcase size={12} className="mr-1" /> {jobType}
            </div>
          )}
          {salary && (
            <div className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full text-xs">
              {salary}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Helper to render event details
  const renderUserEventDetails = () => {
    if (postType !== "event") return null;

    // Only use eventDetails for user event posts, never fall back to data
    if (data._postType === "adminEvent") {
      // Admin event: use flat fields
      const eventTitle = data.eventName || data.title || "";
      const eventDate = data.eventDate || "";
      const eventLocation = data.eventLocation || data.location || data.venue || "";
      const eventSummary = data.eventSummary || data.summary || data.body || "";
      const eventDescription = data.eventDescription || data.description || data.content || data.body || "";
      return (
        <div className="mt-2 space-y-1 text-sm">
          {eventTitle && <div className="font-medium">{eventTitle}</div>}
          <div className="flex flex-wrap gap-2">
            {eventDate && (
              <div className="flex items-center text-gray-600 text-xs">
                <Calendar size={12} className="mr-1" />
                {(() => {
                  try {
                    return new Date(eventDate).toLocaleDateString();
                  } catch {
                    return "Upcoming";
                  }
                })()}
              </div>
            )}
            {eventLocation && (
              <div className="flex items-center text-gray-600 text-xs">
                <MapPin size={12} className="mr-1" /> {eventLocation}
              </div>
            )}
          </div>
          {eventSummary && (
            <div className="mt-1">
              <div className="font-medium text-gray-800 mb-1">Summary:</div>
              <div className="text-xs text-gray-700 whitespace-pre-line">{eventSummary}</div>
            </div>
          )}
          {eventDescription && (
            <div className="mt-1">
              <div className="font-medium text-gray-800 mb-1">Description:</div>
              <div className="text-xs text-gray-700 whitespace-pre-line">{eventDescription}</div>
            </div>
          )}
        </div>
      );
    } else if (data.eventDetails && typeof data.eventDetails === "object") {
      // User event: use only eventDetails
      const event = data.eventDetails;
      const eventName = event.eventName || "";
      const eventDate = event.eventDate || null;
      const location = event.location || event.venue || "";
      const eventSummary = event.summary || "";
      const eventDescription = event.description || "";
      return (
        <div className="mt-2 space-y-1 text-sm">
          {eventName && <div className="font-medium">{eventName}</div>}
          <div className="flex flex-wrap gap-2">
            {eventDate && (
              <div className="flex items-center text-gray-600 text-xs">
                <Calendar size={12} className="mr-1" />
                {(() => {
                  try {
                    return new Date(eventDate).toLocaleDateString();
                  } catch {
                    return "Upcoming";
                  }
                })()}
              </div>
            )}
            {location && (
              <div className="flex items-center text-gray-600 text-xs">
                <MapPin size={12} className="mr-1" /> {location}
              </div>
            )}
          </div>
          {eventSummary && (
            <div className="mt-1">
              <div className="font-medium text-gray-800 mb-1">Summary:</div>
              <div className="text-xs text-gray-700 whitespace-pre-line">{eventSummary}</div>
            </div>
          )}
          {eventDescription && (
            <div className="mt-1">
              <div className="font-medium text-gray-800 mb-1">Description:</div>
              <div className="text-xs text-gray-700 whitespace-pre-line">{eventDescription}</div>
            </div>
          )}
        </div>
      );
    }
    // If not admin event or user event with eventDetails, render nothing
    return null;
  };

  const renderLikedUsers = () => {
    if (!likedUsers || likedUsers.length === 0) return null;

    const currentUserLiked = likedUsers.some(
      (user) => user?._id === currentUserId
    );
    const otherLikedUsers = likedUsers.filter(
      (user) => user?._id !== currentUserId
    );

    return (
      <div className="mt-2 text-sm text-gray-600">
        {currentUserLiked && <span className="font-medium">You</span>}
        {currentUserLiked && otherLikedUsers.length > 0 && " and "}
        {otherLikedUsers.length > 0 && (
          <button
            onClick={() => setShowLikesModal(true)}
            className="text-teal-600 hover:text-teal-700 hover:underline"
          >
            {otherLikedUsers.length === 1
              ? `${otherLikedUsers[0].FirstName} ${otherLikedUsers[0].LastName}`
              : `${otherLikedUsers[0].FirstName} ${otherLikedUsers[0].LastName} and ${otherLikedUsers.length - 1} others`}
          </button>
        )}
        {" liked this post"}
      </div>
    );
  };

  // Helper to render admin job details (for mobile view only)
  const renderAdminJobDetails = () => {
    if (data._postType !== "adminJob") return null;
    // Ensure requirements is always an array
    const requirements = Array.isArray(data.requirements)
      ? data.requirements
      : data.requirements
        ? [data.requirements]
        : [];
    return (
      <div className="mt-3 space-y-2 text-sm">
        <div className="font-semibold text-lg text-blue-700">{data.jobTitle}</div>
        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          {data.location && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <MapPin size={12} className="mr-1" /> {data.location}
            </span>
          )}
          {data.jobType && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <Briefcase size={12} className="mr-1" /> {data.jobType}
            </span>
          )}
          {data.deadline && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <Calendar size={12} className="mr-1" /> Deadline: {new Date(data.deadline).toLocaleDateString()}
            </span>
          )}
        </div>
        {data.salary && (
          <div className="text-xs text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
            Salary: {data.salary}
          </div>
        )}
        {requirements.length > 0 && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Requirements:</div>
            <ul className="list-disc list-inside text-xs text-gray-700">
              {requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>
        )}
        {data.description && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Description:</div>
            <div className="text-xs text-gray-700 whitespace-pre-line">{data.description}</div>
          </div>
        )}
      </div>
    );
  };

  // Helper to render admin event details (for mobile view only)
  const renderAdminEventDetails = () => {
    if (data._postType !== "adminEvent") return null;
    // Support multiple possible field names for event details
    const eventTitle = data.eventName || "";
    const eventDate = data.eventDate || "";
    const eventLocation = data.eventLocation || "";
    const eventSummary = data.eventSummary || "";
    const eventDescription = data.eventDescription || "";
    return (
      <div className="mt-3 space-y-2 text-sm">
        {eventTitle && (
          <div className="font-semibold text-lg text-amber-700">{eventTitle}</div>
        )}
        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          {eventDate && (
            <span className="flex items-center bg-amber-50 px-2 py-0.5 rounded-full">
              <Calendar size={12} className="mr-1" /> {new Date(eventDate).toLocaleDateString()}
            </span>
          )}
          {/* Always show location row for admin events */}
          <span className="flex items-center bg-amber-50 px-2 py-0.5 rounded-full">
            <MapPin size={12} className="mr-1" /> {eventLocation ? eventLocation : <span className="italic text-gray-400">No location specified</span>}
          </span>
        </div>
        {eventSummary && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Summary:</div>
            <div className="text-xs text-gray-700 whitespace-pre-line">{eventSummary}</div>
          </div>
        )}
        {eventDescription && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Description:</div>
            <div className="text-xs text-gray-700 whitespace-pre-line">{eventDescription}</div>
          </div>
        )}
      </div>
    );
  };

  // Helper to render user job details (for mobile view only)
  const renderUserJobDetails = () => {
    // Only for user job posts (not admin jobs)
    if (data._postType === "adminJob" || data.postType !== "job") return null;
    const job = data.jobDetails || {};
    const requirements = Array.isArray(job.requirements)
      ? job.requirements
      : job.requirements
        ? [job.requirements]
        : [];
    return (
      <div className="mt-3 space-y-2 text-sm">
        <div className="font-semibold text-lg text-blue-700">{job.jobTitle}</div>
        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
          {job.companyName && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <Briefcase size={12} className="mr-1" /> {job.companyName}
            </span>
          )}
          {job.location && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <MapPin size={12} className="mr-1" /> {job.location}
            </span>
          )}
          {job.jobType && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <Briefcase size={12} className="mr-1" /> {job.jobType}
            </span>
          )}
          {job.deadline && (
            <span className="flex items-center bg-blue-50 px-2 py-0.5 rounded-full">
              <Calendar size={12} className="mr-1" /> Deadline: {new Date(job.deadline).toLocaleDateString()}
            </span>
          )}
        </div>
        {job.salary && (
          <div className="text-xs text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
            Salary: {job.salary}
          </div>
        )}
        {requirements.length > 0 && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Requirements:</div>
            <ul className="list-disc list-inside text-xs text-gray-700">
              {requirements.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>
        )}
        {/* Description should appear after requirements */}
        {job.description && (
          <div className="mt-2">
            <div className="font-medium text-gray-800 mb-1">Description:</div>
            <div className="text-xs text-gray-700 whitespace-pre-line">{job.description}</div>
          </div>
        )}
      </div>
    );
  };

  // Helper to render admin story details (for mobile view)
  const renderAdminStoryDetails = () => {
    if (data._postType !== "adminStory") return null;
    const storyTitle = data.title || "";
    const tags = Array.isArray(data.parsedTags) ? data.parsedTags : (typeof data.parsedTags === "string" ? data.parsedTags.split(",") : []);
    const storyBody = data.storyBody || "";
    // Image is already handled in media section

    return (
      <div className="mt-3 space-y-2 text-sm">
        <div className="font-semibold text-lg text-blue-700">{storyTitle}</div>

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {tags.map((tag, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-teal-50 text-teal-700 rounded text-xs font-medium">{tag.trim()}</span>
            ))}
          </div>
        )}
        {storyBody && (
          <div className="mt-1">
            <div className="font-medium text-gray-800 mb-1">Story:</div>
            <div className="text-xs text-gray-700 whitespace-pre-line">{storyBody}</div>
          </div>
        )}
      </div>
    );
  };



  return (
    <div className={`relative overflow-hidden ${isAdminPost ? '' : 'bg-white rounded-xl shadow-sm mb-4 p-4'}`}>
      {/* Red Banner removed - handled by MainLayout */}

      <div className={isAdminPost ? 'p-0 pt-0' : ''}>
        {/* Post header with user info */}
        {!isAdminPost && (
          <div className={`flex items-start space-x-2 mb-2`}>
            <div
              className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-500 to-emerald-400 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-sm overflow-hidden cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                const targetId = data.userId?._id || data.userId || data.User?._id;
                if (targetId) navigate(`/user-profile/${targetId}`);
              }}
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={(e) => {
                    console.error("Post image failed to load:", profileImage);
                    e.target.style.display = 'none';
                    e.target.parentNode.innerHTML = initials;
                  }}
                />
              ) : (
                initials
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3
                className="font-medium text-gray-800 text-sm truncate cursor-pointer hover:text-red-600 hover:underline transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  const targetId = data.userId?._id || data.userId || data.User?._id;
                  if (targetId) navigate(`/user-profile/${targetId}`);
                }}
              >
                {fullName}
              </h3>
              {passoutYear && (
                <p className="text-xs text-gray-500">Class of {passoutYear}</p>
              )}
            </div>
          </div>
        )}

      </div>

      {/* Post type indicator */}
      {
        postType !== "regular" && (
          <div className="mb-2">
            {postType === "job" && (
              <span className="inline-flex items-center text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">
                <Briefcase size={10} className="mr-1" /> Job
              </span>
            )}
            {postType === "event" && (
              <span className="inline-flex items-center text-xs px-2 py-0.5 bg-amber-50 text-amber-600 rounded-full">
                <Calendar size={10} className="mr-1" /> Event
              </span>
            )}
            {postType === "media" && (
              <span className="inline-flex items-center text-xs px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full">
                <FileText size={10} className="mr-1" /> Media
              </span>
            )}
          </div>
        )
      }

      {/* Media content - Show first for media posts */}
      {
        data.mediaUrl && (
          <div className="mt-3 rounded-lg overflow-hidden bg-gray-100 relative">
            {data.mediaUrl.match(/\.(mp4|webm|ogg|mov)$/i) ? (
              <div className="relative">
                <video
                  src={data.mediaUrl}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full h-auto max-h-[70vh] object-contain bg-black"
                />
                <button
                  onClick={() => setShowMediaModal(true)}
                  className="absolute bottom-3 right-3 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition-all duration-300 z-10"
                >
                  <Maximize2 size={18} />
                </button>
              </div>
            ) : (
              <>
                <img
                  src={data.mediaUrl}
                  alt="Post media"
                  className="w-full h-auto object-cover"
                />
                <button
                  onClick={() => setShowMediaModal(true)}
                  className="absolute bottom-3 right-3 bg-black bg-opacity-50 hover:bg-opacity-75 text-white rounded-full p-2 transition-all duration-300"
                >
                  <Maximize2 size={18} />
                </button>
              </>
            )}
          </div>
        )
      }

      {/* Post content - Show after media */}
      <div className="text-gray-700 whitespace-pre-line text-sm mt-3">
        {data.content || data.Content || ""}
      </div>
      {renderUserEventDetails()}
      {renderUserJobDetails()}
      {renderAdminJobDetails()}
      {renderAdminEventDetails()}
      {renderAdminStoryDetails()}

      {/* Social interaction buttons */}
      <div className="mt-4 border-t border-gray-100 pt-3">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleLike}
            disabled={isLoading}
            className={`flex items-center space-x-1 text-sm ${liked ? "text-red-500" : "text-gray-500 hover:text-red-500"
              }`}
          >
            <Heart size={18} className={liked ? "fill-current" : ""} />
            <span>{likeCount}</span>
          </button>
          <button
            onClick={handleToggleComments}
            disabled={isLoading}
            className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 text-sm"
          >
            <MessageCircle size={18} />
            <span>{comments.length + comments.reduce((acc, curr) => acc + (curr.replies?.length || 0), 0)}</span>
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className={`flex items-center space-x-1 text-sm ${saved ? "text-teal-500" : "text-gray-500 hover:text-teal-500"
              }`}
          >
            <Bookmark size={18} className={saved ? "fill-current" : ""} />
            <span>{savedCount > 0 ? savedCount : ""}</span>
          </button>
        </div>
        {renderLikedUsers()}
      </div>

      {/* Comments Section */}
      {
        commentVisible && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="space-y-3">
              {/* Existing Comments */}
              {comments.length > 0 ? (
                comments.map((comment) => {
                  const isCommentOwner = comment.userId?._id === currentUserId || comment.userDetails?._id === currentUserId;
                  const firstName = comment.userId?.FirstName || comment.userDetails?.FirstName || "";
                  const lastName = comment.userId?.LastName || comment.userDetails?.LastName || "";
                  const initials = `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
                  const imgError = commentImgErrors[comment._id];

                  return (
                    <div key={comment._id} className="space-y-2">
                      <div className="flex items-start space-x-2 bg-gray-50 p-3 rounded-lg">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-400 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                          {enableCommentAvatarFallback && comment.userId?.profileImage && !imgError ? (
                            <img
                              src={comment.userId.profileImage}
                              alt="Profile"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                              crossOrigin="anonymous"
                              onError={() => setCommentImgErrors((prev) => ({ ...prev, [comment._id]: true }))}
                            />
                          ) : !enableCommentAvatarFallback && comment.userId?.profileImage ? (
                            <img
                              src={comment.userId.profileImage}
                              alt="Profile"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                              crossOrigin="anonymous"
                            />
                          ) : (
                            initials
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-xs text-gray-800">
                              {`${firstName} ${lastName}`}
                            </span>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500">
                                {formatDate(comment.createdAt)}
                              </span>
                              <button
                                onClick={() => toggleReplyInput(comment._id)}
                                className="text-xs text-teal-600 hover:text-teal-700 font-medium ml-2"
                              >
                                Reply
                              </button>
                              {isCommentOwner && (
                                <button
                                  onClick={() => handleDeleteComment(comment._id)}
                                  disabled={isLoading}
                                  className="text-gray-400 hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-gray-700 mt-1">{comment.text}</p>
                        </div>
                      </div>

                      {/* Reply Input */}
                      {replyingTo === comment._id && (
                        <div className="ml-9 flex items-center space-x-2">
                          <input
                            type="text"
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a reply..."
                            className="flex-1 text-xs border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-teal-500"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSubmitReply(comment._id)}
                            className="text-xs bg-teal-500 text-white px-3 py-1.5 rounded-full hover:bg-teal-600"
                          >
                            Reply
                          </button>
                        </div>
                      )}

                      {/* Nested Replies */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="ml-4 space-y-2 border-l-2 border-gray-100 pl-2">
                          {comment.replies.map((reply) => {
                            const replyFirstName = reply.userId?.FirstName || "";
                            const replyLastName = reply.userId?.LastName || "";
                            const replyInitials = `${replyFirstName?.[0] || ""}${replyLastName?.[0] || ""}`.toUpperCase();
                            const replyImgError = replyImgErrors[reply._id];
                            return (
                              <div key={reply._id} className="flex items-start space-x-2 bg-white p-2 rounded-lg border border-gray-50">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                                  {reply.userId?.profileImage && !replyImgError ? (
                                    <img
                                      src={reply.userId.profileImage}
                                      alt="Profile"
                                      className="w-full h-full object-cover"
                                      referrerPolicy="no-referrer"
                                      onError={() => setReplyImgErrors((prev) => ({ ...prev, [reply._id]: true }))}
                                    />
                                  ) : (
                                    replyInitials
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-medium text-xs text-gray-800">
                                      {`${replyFirstName} ${replyLastName}`}
                                    </span>
                                    <span className="text-[10px] text-gray-400">
                                      {formatDate(reply.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-600 mt-0.5">{reply.text}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-3 text-gray-500 text-xs">
                  No comments yet. Be the first to comment!
                </div>
              )}

              {/* New Comment Input */}
              <div className="flex items-center space-x-2 mt-3">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-400 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 overflow-hidden">
                  {userInfo.profileImage ? (
                    <img
                      src={userInfo.profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentNode.innerHTML = initials;
                      }}
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div className="flex-1 flex items-center space-x-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    disabled={isLoading}
                    className="flex-1 border border-gray-200 rounded-full px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-300"
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={isLoading || !newComment.trim()}
                    className="bg-teal-500 text-white px-3 py-1.5 rounded-full text-xs hover:bg-teal-600 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }

      {/* Likes Modal */}
      {
        showLikesModal && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl w-full max-w-md mx-4 max-h-[80vh] overflow-hidden">
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-lg font-semibold flex items-center">
                  <Users size={20} className="mr-2 text-teal-500" />
                  Liked by
                </h3>
                <button
                  onClick={() => setShowLikesModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="overflow-y-auto max-h-[calc(80vh-4rem)]">
                <div className="divide-y">
                  {likedUsers.map((user) => (
                    <div key={user._id} className="p-4 flex items-center">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white font-semibold text-lg mr-3 overflow-hidden">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt="Profile"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.parentNode.innerHTML = `${user.FirstName[0]}${user.LastName[0]}`;
                            }}
                          />
                        ) : (
                          <>
                            {user.FirstName[0]}
                            {user.LastName[0]}
                          </>
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-800">
                          {user.FirstName} {user.LastName}
                        </h4>
                        <p className="text-sm text-gray-500">{user.Email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      }



      {/* Media Modal */}
      {
        showMediaModal && (
          <div
            className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
            onClick={() => setShowMediaModal(false)}
          >
            <div className="relative w-full h-full bg-white rounded-xl overflow-hidden">
              <button
                onClick={() => setShowMediaModal(false)}
                className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition-all duration-300 z-10"
              >
                <X size={24} />
              </button>
              <div className="relative w-full h-full">
                <img
                  src={data.mediaUrl}
                  alt="Post media"
                  className="w-full h-full object-contain max-h-[90vh]"
                />
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}

export default PostCard;
