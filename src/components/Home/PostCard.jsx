import { React, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import socket from "../../socket/socket";
import axios from "../../apis/axios";
import ReactMarkdown from "react-markdown";
import { toast } from "react-toastify";
import { getTokenData } from "../../utils/helpers";
import { useSystemControls } from "../../context/SystemControlsContext";
import {
  Calendar,
  Briefcase,
  Heart,
  MessageCircle,
  Bookmark,
  MapPin,
  Clock,
  FileText,
  X,
  Users,
  IndianRupee,
  Trash2,
  Edit,
} from "lucide-react";


function PostCard({ post, job, hideInteractions, onUnsave }) {
  const navigate = useNavigate();
  const { controls } = useSystemControls();
  const isJobLike = (obj) => obj && typeof obj === 'object' && obj.jobTitle && obj.jobType && obj.location;
  const resolvedJob = job || (isJobLike(post) ? post : null);
  const data = resolvedJob || post;

  // Move all hooks to the top, before any return or conditional
  const [userId, setUserId] = useState(() => {
    const tokenData = getTokenData();
    return tokenData?.id || null;
  });
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [likeCount, setLikeCount] = useState(0);
  const [likedUsers, setLikedUsers] = useState([]);
  const [commentVisible, setCommentVisible] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showMediaModal, setShowMediaModal] = useState(false);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [comments, setComments] = useState([]);
  const [imgError, setImgError] = useState(false);
  const [commentImgErrors, setCommentImgErrors] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyImgErrors, setReplyImgErrors] = useState({});
  const [editingReply, setEditingReply] = useState(null); // { commentId, replyId }
  const [editReplyText, setEditReplyText] = useState("");
  const [editingComment, setEditingComment] = useState(null); // commentId
  const [editCommentText, setEditCommentText] = useState("");

  // Sync state with data after mount
  useEffect(() => {
    if (!data || typeof data !== "object") return;
    // Check if liked: support both boolean isLiked and checking the likes array
    const isLiked = post?.isLiked || (data?.likes && data.likes.some(like => {
      const likeId = typeof like === 'object' ? like._id : like;
      return String(likeId) === String(userId);
    })) || false;
    setLiked(isLiked);

    // Check if saved: support checking savedBy array
    const isSaved = data?.savedBy?.some((id) => {
      const saveId = typeof id === 'object' ? id._id : id;
      return String(saveId) === String(userId);
    }) || false;
    setSaved(isSaved);
    setSavedCount(data?.savedBy?.length || 0);
    setLikeCount(data?.likes?.length || 0);
    setLikedUsers(data?.likes || []);
    setComments(
      (data?.comments || []).map((comment) => ({
        _id: comment._id,
        text: comment.text,
        createdAt: comment.createdAt,
        userId: {
          _id: comment.userId?._id || comment.userId,
          FirstName: comment.userId?.FirstName || "",
          LastName: comment.userId?.LastName || "",
          profileImage: comment.userId?.profileImage || "",
        },
        likes: comment.likes || [],
        replies: (comment.replies || []).map((reply) => ({
          _id: reply._id,
          text: reply.text,
          createdAt: reply.createdAt,
          userId: {
            _id: reply.userId?._id || reply.userId,
            FirstName: reply.userId?.FirstName || "",
            LastName: reply.userId?.LastName || "",
            profileImage: reply.userId?.profileImage || "",
          },
          likes: reply.likes || [],
        })),
      }))
    );
  }, [data, post, userId]);

  // Effects
  useEffect(() => {
    const tokenData = getTokenData();
    if (tokenData?.id) {
      setUserId(tokenData.id);
    }
  }, []);

  // WebSocket listeners for live updates to likes, comments, and saves
  useEffect(() => {
    if (!data || !data._id) return;

    const handlePostInteraction = (payload) => {
      if (String(payload.postId) === String(data._id)) {
        if (payload.likes) {
          setLikedUsers(payload.likes);
          setLikeCount(payload.likes.length);
          const isLiked = payload.likes.some(like => {
            const likeId = typeof like === 'object' ? like._id : like;
            return String(likeId) === String(userId);
          });
          setLiked(isLiked);
        }
        if (payload.comments) {
          const formattedComments = (payload.comments || []).map((comment) => ({
            _id: comment._id,
            text: comment.text,
            createdAt: comment.createdAt,
            userId: {
              _id: comment.userId?._id || comment.userId,
              FirstName: comment.userId?.FirstName || "",
              LastName: comment.userId?.LastName || "",
              profileImage: comment.userId?.profileImage || "",
            },
            likes: comment.likes || [],
            replies: (comment.replies || []).map((reply) => ({
              _id: reply._id,
              text: reply.text,
              createdAt: reply.createdAt,
              userId: {
                _id: reply.userId?._id || reply.userId,
                FirstName: reply.userId?.FirstName || "",
                LastName: reply.userId?.LastName || "",
                profileImage: reply.userId?.profileImage || "",
              },
              likes: reply.likes || [],
            })),
          }));
          setComments(formattedComments);
        }
      }
    };

    const handlePostSaved = (payload) => {
      if (String(payload.postId) === String(data._id)) {
        setSavedCount(payload.savedCount);
        if (String(payload.userId) === String(userId)) {
          setSaved(true);
        }
      }
    };

    const handlePostUnsaved = (payload) => {
      if (String(payload.postId) === String(data._id)) {
        setSavedCount(payload.savedCount);
        if (String(payload.userId) === String(userId)) {
          setSaved(false);
        }
      }
    };

    socket.on("postInteraction", handlePostInteraction);
    socket.on("postSaved", handlePostSaved);
    socket.on("postUnsaved", handlePostUnsaved);

    return () => {
      socket.off("postInteraction", handlePostInteraction);
      socket.off("postSaved", handlePostSaved);
      socket.off("postUnsaved", handlePostUnsaved);
    };
  }, [data._id, userId]);

  // At the top of render, handle invalid data:
  if (!data || typeof data !== "object") return null;

  // Helper function for user comparison with improved type handling
  const isSameUser = (commentUserId) => {
    if (!commentUserId || !userId) {
      return false;
    }

    // Handle both string and object IDs
    const commentId =
      typeof commentUserId === "object" ? commentUserId._id : commentUserId;
    const isMatch = String(commentId).trim() === String(userId).trim();

    return isMatch;
  };

  // Format the date
  const getFormattedDate = (dateString) => {
    try {
      if (!dateString) return "Recently";
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Recently"; // Invalid date
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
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
  const isAdminJob = resolvedJob && resolvedJob.postedByAdmin;

  const handleLike = async () => {
    const token = localStorage.getItem("authToken");
    try {
      let url, body = {};

      if (isAdminPost) {
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/like/${postType}/${data._id}`;
        body = {};
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/like/post/${data._id}`;
        body = { userId };
      }
      const response = await axios.post(
        url,
        body,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setLiked(response.data.isLiked);
      setLikeCount(response.data.likeCount);
      setLikedUsers(response.data.likedUsers || []);
    } catch (err) {
      console.error("Like toggle failed", err);
    }
  };

  // Toggle comment visibility
  const handleToggleComments = () => {
    setCommentVisible(!commentVisible);
  };

  // Add this after handleToggleComments and before the useEffect
  const handlePostComment = async () => {
    if (!controls.user_comments_enabled) {
      toast.error("Comments and replies have been temporarily disabled by the Super Admin.");
      return;
    }
    if (!newComment.trim()) return;

    try {
      const token = localStorage.getItem("authToken");
      let url, body = {};
      if (isAdminPost) {
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/comment/${postType}/${data._id}`;
        body = { commentText: newComment.trim() };
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/comment/post/${data._id}`;
        body = { commentText: newComment.trim() };
      }
      const response = await axios.post(
        url,
        body,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.comment) {
        const newCommentData = {
          _id: response.data.comment._id,
          text: response.data.comment.text,
          createdAt: response.data.comment.createdAt,
          userId: {
            _id: response.data.comment.userId._id,
            FirstName:
              response.data.comment.userDetails?.FirstName ||
              response.data.comment.userId.FirstName,
            LastName:
              response.data.comment.userDetails?.LastName ||
              response.data.comment.userId.LastName,
            profileImage:
              response.data.comment.userDetails?.profileImage ||
              response.data.comment.userId.profileImage ||
              "",
          },
        };
        setComments((prevComments) => {
          const exists = prevComments.some((c) => String(c._id) === String(newCommentData._id));
          if (exists) return prevComments;
          return [...prevComments, newCommentData];
        });
        setNewComment("");
      }
    } catch {
      console.error("Failed to post comment.");
      alert("Failed to post comment. Please try again.");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const token = localStorage.getItem("authToken");

      let url;
      if (isAdminPost) {
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/delete/comment/${postType}/${data._id}/${commentId}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/delete/comment/${data._id}/${commentId}`;
      }

      await axios.delete(
        url,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setComments(comments.filter((comment) => comment._id !== commentId));
    } catch {
      console.error("Failed to delete comment.");
      alert("Failed to delete comment. Please try again.");
    }
  };

  const handleDeleteReply = async (commentId, replyId) => {
    if (!window.confirm("Are you sure you want to delete this reply?")) return;
    try {
      const token = localStorage.getItem("authToken");
      const url = `${import.meta.env.VITE_USER_API_URL}/user/delete/reply/${data._id}/${commentId}/${replyId}`;

      await axios.delete(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setComments((prevComments) =>
        prevComments.map((comment) => {
          if (comment._id === commentId) {
            return {
              ...comment,
              replies: comment.replies.filter((reply) => reply._id !== replyId),
            };
          }
          return comment;
        })
      );
    } catch (err) {
      console.error("Failed to delete reply:", err);
      alert("Failed to delete reply. Please try again.");
    }
  };

  const handleEditReply = async (commentId, replyId) => {
    if (!editReplyText.trim()) return;

    try {
      const token = localStorage.getItem("authToken");
      const url = `${import.meta.env.VITE_USER_API_URL}/user/edit/reply/${data._id}/${commentId}/${replyId}`;

      const response = await axios.put(
        url,
        { replyText: editReplyText.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.reply) {
        setComments((prevComments) =>
          prevComments.map((comment) => {
            if (comment._id === commentId) {
              return {
                ...comment,
                replies: comment.replies.map((reply) =>
                  reply._id === replyId
                    ? { ...reply, text: response.data.reply.text }
                    : reply
                ),
              };
            }
            return comment;
          })
        );
        setEditingReply(null);
        setEditReplyText("");
      }
    } catch (err) {
      console.error("Failed to edit reply:", err);
      alert("Failed to edit reply. Please try again.");
    }
  };

  const handleCommentLike = async (commentId) => {
    try {
      const token = localStorage.getItem("authToken");
      const url = `${import.meta.env.VITE_USER_API_URL}/user/like/comment/${data._id}/${commentId}`;

      const response = await axios.post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment._id === commentId
            ? { ...comment, likes: response.data.likes }
            : comment
        )
      );
    } catch (err) {
      console.error("Failed to toggle comment like:", err);
    }
  };

  const handleReplyLike = async (commentId, replyId) => {
    try {
      const token = localStorage.getItem("authToken");
      const url = `${import.meta.env.VITE_USER_API_URL}/user/like/reply/${data._id}/${commentId}/${replyId}`;

      const response = await axios.post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComments((prevComments) =>
        prevComments.map((comment) => {
          if (comment._id === commentId) {
            return {
              ...comment,
              replies: comment.replies.map((reply) =>
                reply._id === replyId
                  ? { ...reply, likes: response.data.likes }
                  : reply
              ),
            };
          }
          return comment;
        })
      );
    } catch (err) {
      console.error("Failed to toggle reply like:", err);
    }
  };

  const startEditingReply = (commentId, reply, text) => {
    setEditingReply({ commentId, replyId: reply._id });
    setEditReplyText(text);
  };

  const cancelEditingReply = () => {
    setEditingReply(null);
    setEditReplyText("");
  };

  const startEditingComment = (comment, text) => {
    setEditingComment(comment._id);
    setEditCommentText(text);
  };

  const cancelEditingComment = () => {
    setEditingComment(null);
    setEditCommentText("");
  };

  const handleEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;

    try {
      const token = localStorage.getItem("authToken");
      let url;
      if (isAdminPost) {
        // Admin posts don't support comment editing yet based on provided controller content
        // But we can try to fall back or show error if needed. 
        // For now, only UserPosts support it.
        console.warn("Editing comments on admin posts is not fully supported yet in this view context.");
        return;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/edit/comment/${data._id}/${commentId}`;
      }

      const response = await axios.put(
        url,
        { commentText: editCommentText.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.comment) {
        setComments((prevComments) =>
          prevComments.map((comment) =>
            comment._id === commentId
              ? { ...comment, text: response.data.comment.text }
              : comment
          )
        );
        setEditingComment(null);
        setEditCommentText("");
      }
    } catch (err) {
      console.error("Failed to edit comment:", err);
      alert("Failed to edit comment. Please try again.");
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

  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const handleSubmitReply = async (commentId) => {
    if (!replyText.trim() || isSubmittingReply) return;
    setIsSubmittingReply(true);

    try {
      const token = localStorage.getItem("authToken");
      let url;

      if (isAdminPost) {
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/reply/${postType}/${data._id}/${commentId}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/comment/reply/${data._id}/${commentId}`;
      }

      const response = await axios.post(url, { replyText: replyText.trim() }, {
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
            _id: response.data.reply.userId?._id || userId,
            FirstName: response.data.reply.userId?.FirstName || userInfo.FirstName,
            LastName: response.data.reply.userId?.LastName || userInfo.LastName,
            profileImage: response.data.reply.userId?.profileImage || userInfo.profileImage,
          },
          likes: [],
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
    } catch (err) {
      console.error("Failed to post reply:", err);
      alert("Failed to post reply. Please try again.");
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("authToken");
      let url;

      if (isAdminPost) {
        url = `${import.meta.env.VITE_USER_API_URL}/user/admin/${saved ? "unsave" : "save"}/${postType}/${data._id}`;
      } else {
        url = `${import.meta.env.VITE_USER_API_URL}/user/${saved ? "unsave" : "save"}/post/${data._id}`;
      }
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            "Content-Type": "application/json",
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
        alert(err?.response?.data?.message || "Failed to save/unsave post");
      }
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      const token = localStorage.getItem("authToken");
      await axios.delete(
        `${import.meta.env.VITE_USER_API_URL}/delete/post/${data._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Socket in MainLayout will handle removal
    } catch (err) {
      console.error("Failed to delete post:", err);
      alert("Failed to delete post.");
    }
  };

  // Get user information - handle both formats that might exist in the data
  let userInfo = data.User || data.userId || {};

  // If this is an admin job, admin event, or admin story, use "Admin"
  const isAdminPost = data.postedByAdmin || data.postedByDeveloper || data.adminProfile || data.developerId || data.adminId || (data.postType === "story" && data.adminProfile);
  if (isAdminPost) {
    userInfo = {
      FirstName: "",
      LastName: "",
      profileImage: null,
    };
  }
  const firstName = userInfo.FirstName || "";
  const lastName = userInfo.LastName || "";
  const profileImage = userInfo.profileImage || "";
  const initials = !isAdminPost ? `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() : "";
  const fullName = !isAdminPost
    ? (firstName && lastName ? `${firstName} ${lastName}` : "")
    : "";

  // Helper to render job details if it's a job post or admin job
  const renderJobDetails = () => {
    // For admin jobs (flat job object)
    if (resolvedJob) {
      return (
        <div className="mt-4 space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              {resolvedJob.jobTitle}
            </h3>
            <span className="px-3 py-1 text-sm font-medium text-red-600 bg-red-50 rounded-full">
              {resolvedJob.jobType}
            </span>
          </div>
          {/* Job Category */}
          {resolvedJob.jobType && (
            <div className="flex items-center text-gray-600">
              <Briefcase size={16} className="mr-2" />
              <span className="text-sm">Category: {resolvedJob.jobType}</span>
            </div>
          )}
          {/* City */}
          {resolvedJob.location && (
            <div className="flex items-center text-gray-600">
              <MapPin size={16} className="mr-2" />
              <span className="text-sm">City: {resolvedJob.location}</span>
            </div>
          )}
          {/* Salary */}
          {resolvedJob.salary && (
            <div className="flex items-center text-gray-600">
              <IndianRupee size={16} className="mr-2" />
              <span className="text-sm">Salary: {resolvedJob.salary}</span>
            </div>
          )}
          {/* Description */}
          {resolvedJob.description && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Description:</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{resolvedJob.description}</p>
            </div>
          )}
          {/* Requirements */}
          {resolvedJob.requirements && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Requirements:</h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">{resolvedJob.requirements}</p>
            </div>
          )}
          {/* Application Deadline */}
          {resolvedJob.deadline && (
            <div className="flex items-center text-gray-600">
              <Calendar size={16} className="mr-2" />
              <span className="text-sm">Application Deadline: {new Date(resolvedJob.deadline).toLocaleDateString()}</span>
            </div>
          )}
          {/* Apply Link */}
          {resolvedJob.applyLink && (
            <div className="mt-3">
              <a
                href={resolvedJob.applyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-300"
              >
                Apply
              </a>
            </div>
          )}
        </div>
      );
    }
    // ...existing code for post.jobDetails...
    if (post && post.postType === "job" && post.jobDetails) {
      return (
        <div className="mt-4 space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              {post.jobDetails.jobTitle}
            </h3>
            <span className="px-3 py-1 text-sm font-medium text-red-600 bg-red-50 rounded-full">
              {post.jobDetails.jobType}
            </span>
          </div>

          <div className="flex items-center text-gray-600">
            <Briefcase size={16} className="mr-2" />
            <span className="text-sm">{post.jobDetails.companyName}</span>
          </div>

          <div className="flex items-center text-gray-600">
            <MapPin size={16} className="mr-2" />
            <span className="text-sm">{post.jobDetails.location}</span>
          </div>

          {post.jobDetails.salary && (
            <div className="flex items-center text-gray-600">
              <IndianRupee size={16} className="mr-2" />
              <span className="text-sm">{post.jobDetails.salary}</span>
            </div>
          )}

          {post.jobDetails.deadline && (
            <div className="flex items-center text-gray-600">
              <Calendar size={16} className="mr-2" />
              <span className="text-sm">
                Deadline:{" "}
                {new Date(post.jobDetails.deadline).toLocaleDateString()}
              </span>
            </div>
          )}

          {post.jobDetails.requirements && (
            <div className="mt-3">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Requirements:
              </h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">
                {post.jobDetails.requirements}
              </p>
            </div>
          )}
          {data.content && (
            <div className="mt-3">
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Description:
              </h4>
              <p className="text-sm text-gray-600 whitespace-pre-line">
                {data.content}
              </p>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Helper to render event details if it's an event post
  const renderEventDetails = () => {
    if (postType !== "event") return null;

    let event, adminContent = "";
    if (data.adminProfile) {
      // Admin event: flat fields
      event = data;
      adminContent = data.content || "";
    } else if (data.eventDetails && typeof data.eventDetails === "object") {
      // User event: nested eventDetails
      event = data.eventDetails;
    } else {
      event = data;
    }

    // Prefer eventName, fallback to title
    const eventName = event.eventName || "";
    const eventDate = event.eventDate || "";
    // For admin events, check both location and venue
    const eventLocation = event.location || event.eventLocation || "";
    // For summary, check summary and body
    const eventSummary = event.summary || event.eventSummary || "";
    // For description, check description, content, and body
    const eventDescription = event.eventDescription || data.content || "";
    if (!eventName) return null; // If no event name, don't render
    return (
      <div className="mt-4 space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">
            {eventName}
          </h3>
        </div>

        {eventDate && (
          <div className="flex items-center text-gray-600">
            <Calendar size={16} className="mr-2" />
            <span className="text-sm">
              {new Date(eventDate).toLocaleDateString()}
            </span>
          </div>
        )}

        {eventLocation && (
          <div className="flex items-center text-gray-600">
            <MapPin size={16} className="mr-2" />
            <span className="text-sm">{eventLocation}</span>
          </div>
        )}

        {eventDescription && (
          <div className="mt-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Description:
            </h4>
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {eventDescription}
            </p>
          </div>
        )}

        {eventSummary && (
          <div className="mt-3">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Summary:
            </h4>
            <p className="text-sm text-gray-600 whitespace-pre-line">
              {eventSummary}
            </p>
          </div>
        )}
      </div>
    );
  };

  // Helper to render admin story details (title, author, tags, description/body, image)
  const renderAdminStoryDetails = () => {
    if (postType !== "story" || !data.adminProfile) return null;
    const storyTitle = data.title || "";
    const tags = Array.isArray(data.parsedTags) ? data.parsedTags : (typeof data.parsedTags === "string" ? data.parsedTags.split(",") : []);
    const storyBody = data.storyBody || "";
    // Image is already handled in media section

    return (
      <div className="mt-4 space-y-3 pt-4">
        <h3 className="text-lg font-semibold text-gray-800">{storyTitle}</h3>

        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag, idx) => (
              <span key={idx} className="px-2 py-1 bg-red-50 text-red-700 rounded text-xs font-medium">{tag.trim()}</span>
            ))}
          </div>
        )}
        {storyBody && (
          <div className="mt-2">
            <h4 className="text-sm font-medium text-gray-700 mb-1">Story:</h4>
            <p className="text-sm text-gray-800 whitespace-pre-line">{storyBody}</p>
          </div>
        )}
      </div>
    );
  };

  const renderLikedUsers = () => {
    if (!likedUsers || likedUsers.length === 0) return null;

    const currentUserLiked = likedUsers.some(
      (user) => user?._id === userId // Changed from currentUserId
    );
    const otherLikedUsers = likedUsers.filter(
      (user) => user?._id !== userId // Changed from currentUserId
    );

    return (
      <div className="mt-2 text-sm text-gray-600">
        {currentUserLiked && <span className="font-medium">You</span>}
        {currentUserLiked && otherLikedUsers.length > 0 && " and "}
        {otherLikedUsers.length > 0 && (
          <button
            onClick={() => setShowLikesModal(true)}
            className="text-red-600 hover:text-red-700 hover:underline"
          >
            {otherLikedUsers.length === 1
              ? `${otherLikedUsers[0].FirstName} ${otherLikedUsers[0].LastName}`
              : `${otherLikedUsers[0].FirstName} ${otherLikedUsers[0].LastName
              } and ${otherLikedUsers.length - 1} others`}
          </button>
        )}
        {" liked this post"}
      </div>
    );
  };

  // Determine if this is an admin post and what type
  // Determine if this is an admin post and what type
  // const showBanner = isAdminPost; // Logic moved to MainLayout



  return (
    <div className="bg-white rounded-lg relative overflow-hidden p-4">

      {/* Post header */}
      {/* Post header */}
      {!isAdminPost && (
        <div className="flex items-start space-x-3">
          <div
            className="bg-red-500 rounded-full w-10 h-10 flex items-center justify-center text-white font-semibold uppercase overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              const targetId = data.userId?._id || data.userId || data.User?._id;
              if (targetId) navigate(`/user-profile/${targetId}`);
            }}
          >
            {profileImage && !imgError ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-10 h-10 object-cover rounded-full"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
              />
            ) : (
              initials || (typeof User !== 'undefined' ? <User size={20} /> : null)
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
                <h3
                  className="text-sm font-semibold text-gray-900 cursor-pointer hover:text-red-600 hover:underline transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    const targetId = data.userId?._id || data.userId || data.User?._id;
                    if (targetId) navigate(`/user-profile/${targetId}`);
                  }}
                >
                  {fullName}
                </h3>
              </div>
              {isSameUser(data.userId) && (
                <button
                  onClick={handleDeletePost}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
                  title="Delete Post"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}


      {/* Spacer for Banner if shown - Removed in favor of wrapper padding */}

      {/* Media content - Show first */}
      {
        post && post.mediaUrl ? (
          <div className="mt-3">
            {/\.(mp4|webm|ogg|mov|avi|mkv)($|\?)/i.test(post.mediaUrl) ? (
              <video
                src={post.mediaUrl}
                controls
                className="rounded-lg max-h-72 w-full"
              />
            ) : (
              <img
                src={post.mediaUrl}
                alt="Post media"
                className="rounded-lg max-h-72 w-full object-cover cursor-pointer"
                onClick={() => setShowMediaModal(true)}
              />
            )}
          </div>
        ) : (
          data.media && Array.isArray(data.media) && data.media.length > 0 && (
            <div className="mt-3">
              {data.media.map((media, index) => (
                <div key={index} className="relative">
                  {media.type?.startsWith("image/") ? (
                    <img
                      src={media.url}
                      alt={`Post media ${index + 1}`}
                      className="rounded-lg w-full object-cover cursor-pointer"
                      onClick={() => setShowMediaModal(true)}
                    />
                  ) : media.type?.startsWith("video/") ? (
                    <video
                      src={media.url}
                      controls
                      className="rounded-lg w-full"
                    />
                  ) : (
                    <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                      <FileText size={20} className="text-gray-500" />
                      <span className="text-sm text-gray-700">
                        {media.name || "Document"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )
      }
      {/* Post content - Show after media */}
      <div className="mt-3">
        {job ? (
          renderJobDetails()
        ) : post && post.postType === "job" && (post.jobDetails || post._isAdmin || post.postedByAdmin) ? (
          renderJobDetails()
        ) : post && post.postType === "event" && (post.eventDetails || post.adminProfile || post._isAdmin) ? (
          renderEventDetails()
        ) : post && post.postType === "story" && data.adminProfile ? (
          renderAdminStoryDetails()
        ) : (
          <div className="text-sm text-gray-800 whitespace-pre-wrap prose prose-sm max-w-none">
            <ReactMarkdown
              components={{
                p: ({ ...props }) => <p className="mb-1 text-gray-800" {...props} />,
                a: ({ ...props }) => <a className="text-blue-600 hover:underline" {...props} />
              }}
            >
              {data.content || data.announcementContent || data.description || data.text || ""}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Interaction buttons - only show if not in editing mode */}
      {
        !hideInteractions && (
          <div className="mt-4 border-t border-gray-100 pt-3">
            <div className="flex items-center space-x-4">
              {/* Interaction buttons */}
              <>
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-1 text-sm ${liked ? "text-red-500" : "text-gray-500 hover:text-red-500"
                    }`}
                >
                  <Heart size={18} className={liked ? "fill-current" : ""} />
                  <span>{likeCount}</span>
                </button>
                <button
                  onClick={handleToggleComments}
                  className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 text-sm"
                >
                  <MessageCircle size={18} />
                  <span>{comments.length + comments.reduce((acc, curr) => acc + (curr.replies?.length || 0), 0)}</span>
                </button>
                <button
                  onClick={handleSave}
                  className={`flex items-center space-x-1 text-sm ${saved ? "text-red-500" : "text-gray-500 hover:text-red-500"
                    }`}
                >
                  <Bookmark size={18} className={saved ? "fill-current" : ""} />
                  <span>{savedCount > 0 ? savedCount : ""}</span>
                </button>
              </>
            </div>
            {renderLikedUsers()}
          </div>
        )
      }

      {/* Comments section - only show if not in editing mode */}
      {
        !hideInteractions && commentVisible && (
          <div className="mt-4 space-y-3">
            {/* Comment input */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 text-sm border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <button
                onClick={handlePostComment}
                className="px-4 py-2 bg-red-500 text-white rounded-full text-sm font-medium hover:bg-red-600 transition-colors duration-200"
              >
                Post
              </button>
            </div>

            {/* Comments list */}
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {comments.map((comment) => {
                const initials = `${(comment.userId?.FirstName?.[0] || "").toUpperCase()}${(comment.userId?.LastName?.[0] || "").toUpperCase()}`;
                const imgError = commentImgErrors[comment._id];
                return (
                  <div key={comment._id} className="space-y-2">
                    <div className="flex items-start space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-red-400 text-white flex items-center justify-center text-xs font-semibold overflow-hidden flex-shrink-0">
                        {comment.userId?.profileImage && !imgError ? (
                          <img
                            src={comment.userId.profileImage}
                            alt="Profile"
                            className="w-8 h-8 object-cover rounded-full"
                            referrerPolicy="no-referrer"
                            onError={() => setCommentImgErrors((prev) => ({ ...prev, [comment._id]: true }))}
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-50 rounded-lg px-3 py-2">
                          <p className="text-sm font-medium text-gray-900">
                            {`${comment.userId?.FirstName || ""} ${comment.userId?.LastName || ""}`}
                          </p>
                          {editingComment === comment._id ? (
                            <div className="mt-1">
                              <input
                                type="text"
                                value={editCommentText}
                                onChange={(e) => setEditCommentText(e.target.value)}
                                className="w-full text-sm border border-gray-300 rounded px-2 py-1 mb-1 focus:outline-none focus:border-red-500"
                                autoFocus
                              />
                              <div className="flex justify-end space-x-2">
                                <button
                                  onClick={cancelEditingComment}
                                  className="text-xs text-gray-500 hover:text-gray-700"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleEditComment(comment._id)}
                                  className="text-xs text-white bg-red-500 px-2 py-0.5 rounded hover:bg-red-600"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-700">{comment.text}</p>
                          )}
                        </div>
                        <div className="mt-1 flex items-center space-x-3">
                          <span className="text-xs text-gray-500">
                            {getFormattedDate(comment.createdAt)}
                          </span>

                          <button
                            onClick={() => handleCommentLike(comment._id)}
                            className={`text-xs flex items-center space-x-1 ${(comment.likes || []).some((id) => String(id) === String(userId))
                              ? "text-red-500"
                              : "text-gray-500 hover:text-red-500"
                              }`}
                          >
                            <Heart
                              size={12}
                              className={
                                (comment.likes || []).some(
                                  (id) => String(id) === String(userId)
                                )
                                  ? "fill-current"
                                  : ""
                              }
                            />
                            <span>{comment.likes?.length || 0}</span>
                          </button>

                          {!isAdminPost && (comment.likes || []).some(id => String(id) === String((typeof data.userId === 'object' ? data.userId._id : data.userId))) && (
                            <div className="flex items-center space-x-1 bg-red-50 px-1.5 py-0.5 rounded-full" title="Author liked">
                              {profileImage ? (
                                <img src={profileImage} alt="Author" className="w-3 h-3 rounded-full object-cover" />
                              ) : (
                                <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center text-[8px] text-white">A</div>
                              )}
                            </div>
                          )}

                          <button
                            onClick={() => toggleReplyInput(comment._id)}
                            className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                          >
                            Reply
                          </button>

                          {!isAdminPost && comment.userId?._id && userId && isSameUser(comment.userId._id) && (
                            <>
                              {editingComment !== comment._id && (
                                <button
                                  onClick={() => startEditingComment(comment, comment.text)}
                                  className="text-xs text-blue-500 hover:text-blue-600"
                                >
                                  Edit
                                </button>
                              )}
                            </>
                          )}

                          {comment.userId?._id &&
                            userId &&
                            (isSameUser(comment.userId._id) || (!isAdminPost && isSameUser(data.userId))) && (
                              <button
                                onClick={() => handleDeleteComment(comment._id)}
                                className="text-xs text-red-500 hover:text-red-600"
                              >
                                Delete
                              </button>
                            )}
                        </div>

                        {/* Reply Input */}
                        {replyingTo === comment._id && (
                          <div className="mt-2 flex items-center space-x-2">
                            <input
                              type="text"
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder="Write a reply..."
                              className="flex-1 text-xs border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-red-500"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSubmitReply(comment._id)}
                              className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-full hover:bg-red-600"
                            >
                              Reply
                            </button>
                          </div>
                        )}

                        {/* Nested Replies */}
                        {comment.replies && comment.replies.length > 0 && (
                          <div className="mt-2 space-y-2 pl-2 border-l-2 border-gray-100">
                            {comment.replies.map((reply) => {
                              const replyInitials = `${(reply.userId?.FirstName?.[0] || "").toUpperCase()}${(reply.userId?.LastName?.[0] || "").toUpperCase()}`;
                              const replyImgError = replyImgErrors[reply._id];
                              return (
                                <div key={reply._id} className="flex items-start space-x-2">
                                  <div className="w-6 h-6 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center text-xs font-semibold overflow-hidden flex-shrink-0">
                                    {reply.userId?.profileImage && !replyImgError ? (
                                      <img
                                        src={reply.userId.profileImage}
                                        alt="Profile"
                                        className="w-6 h-6 object-cover rounded-full"
                                        referrerPolicy="no-referrer"
                                        onError={() => setReplyImgErrors((prev) => ({ ...prev, [reply._id]: true }))}
                                      />
                                    ) : (
                                      replyInitials
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className="bg-gray-50 rounded-lg px-3 py-2">
                                      <p className="text-xs font-medium text-gray-900">
                                        {`${reply.userId?.FirstName || ""} ${reply.userId?.LastName || ""}`}
                                      </p>
                                      {editingReply?.replyId === reply._id ? (
                                        <div className="mt-1">
                                          <input
                                            type="text"
                                            value={editReplyText}
                                            onChange={(e) => setEditReplyText(e.target.value)}
                                            className="w-full text-xs border border-gray-300 rounded px-2 py-1 mb-1 focus:outline-none focus:border-red-500"
                                            autoFocus
                                          />
                                          <div className="flex justify-end space-x-2">
                                            <button
                                              onClick={cancelEditingReply}
                                              className="text-xs text-gray-500 hover:text-gray-700"
                                            >
                                              Cancel
                                            </button>
                                            <button
                                              onClick={() => handleEditReply(comment._id, reply._id)}
                                              className="text-xs text-white bg-red-500 px-2 py-0.5 rounded hover:bg-red-600"
                                            >
                                              Save
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <p className="text-xs text-gray-700">{reply.text}</p>
                                      )}
                                    </div>
                                    <div className="mt-1 flex items-center space-x-3">
                                      <span className="text-xs text-gray-400">
                                        {getFormattedDate(reply.createdAt)}
                                      </span>

                                      <button
                                        onClick={() => handleReplyLike(comment._id, reply._id)}
                                        className={`text-xs flex items-center space-x-1 ${(reply.likes || []).some((id) => String(id) === String(userId))
                                          ? "text-red-500"
                                          : "text-gray-500 hover:text-red-500"
                                          }`}
                                      >
                                        <Heart
                                          size={10}
                                          className={
                                            (reply.likes || []).some(
                                              (id) => String(id) === String(userId)
                                            )
                                              ? "fill-current"
                                              : ""
                                          }
                                        />
                                        <span>{reply.likes?.length || 0}</span>
                                      </button>

                                      {!isAdminPost && (reply.likes || []).some(id => String(id) === String((typeof data.userId === 'object' ? data.userId._id : data.userId))) && (
                                        <div className="flex items-center space-x-1 bg-red-50 px-1.5 py-0.5 rounded-full" title="Author liked">
                                          {profileImage ? (
                                            <img src={profileImage} alt="Author" className="w-3 h-3 rounded-full object-cover" />
                                          ) : (
                                            <div className="w-3 h-3 rounded-full bg-red-500 flex items-center justify-center text-[8px] text-white">A</div>
                                          )}
                                        </div>
                                      )}

                                      {!isAdminPost && reply.userId?._id && isSameUser(reply.userId._id) && (
                                        <>
                                          {editingReply?.replyId !== reply._id && (
                                            <button
                                              onClick={() => startEditingReply(comment._id, reply, reply.text)}
                                              className="text-xs text-blue-500 hover:text-blue-600 font-medium"
                                            >
                                              Edit
                                            </button>
                                          )}
                                        </>
                                      )}
                                      {!isAdminPost && (isSameUser(data.userId) || (reply.userId?._id && isSameUser(reply.userId._id)) || (comment.userId?._id && isSameUser(comment.userId._id))) && (
                                        <button
                                          onClick={() => handleDeleteReply(comment._id, reply._id)}
                                          className="text-xs text-red-500 hover:text-red-600"
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      }
      {
        showMediaModal && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="relative max-w-4xl w-full">
              <button
                onClick={() => setShowMediaModal(false)}
                className="absolute top-4 right-4 text-white hover:text-gray-300"
              >
                <X size={24} />
              </button>
              <img
                src={post.mediaUrl || (data.media && data.media[0]?.url)}
                alt="Post media"
                className="max-h-[80vh] w-full object-contain"
              />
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
                  <Users size={20} className="mr-2 text-red-500" />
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
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-red-500 flex items-center justify-center text-white font-semibold text-lg mr-3 overflow-hidden">
                        {user.profileImage ? (
                          <img
                            src={user.profileImage}
                            alt="Profile"
                            className="w-10 h-10 object-cover rounded-full"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <>
                            {user.FirstName && user.FirstName[0]}
                            {user.LastName && user.LastName[0]}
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
    </div >
  );
}

export default PostCard;
