import React, { useState, useRef, useEffect } from "react";
import { X, Send, Upload } from "lucide-react";
import { gsap } from "gsap";
import { useLocation } from "react-router-dom";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import { format } from "date-fns";

const SMART_ACTIONS = [
  {
    keywords: ["event", "events", "meetup"],
    label: "Go to Events",
    action: () => window.location.href = "/get-events"
  },
  {
    keywords: ["job", "jobs", "career"],
    label: "Go to Jobs",
    action: () => window.location.href = "/get-jobs"
  },
  {
    keywords: ["profile", "edit profile", "settings"],
    label: "Edit Profile",
    action: () => window.location.href = "/profile/edit"
  },
  {
    keywords: ["network", "connect", "connections"],
    label: "Go to Network",
    action: () => window.location.href = "/network"
  }
];

function getSmartActions(lastBotMessage) {
  if (!lastBotMessage) return [];
  const text = lastBotMessage.text.toLowerCase();
  return SMART_ACTIONS.filter(action =>
    action.keywords.some(keyword => text.includes(keyword))
  );
}

const POST_INTENTS = [
  { type: "regular", keywords: ["create post", "new post", "post something", "write post"] },
  { type: "job", keywords: ["post a job", "create job", "job post", "add job"] },
  { type: "event", keywords: ["create event", "post event", "add event"] },
  { type: "donation", keywords: ["start donation", "create donation", "donation post"] },
];

function detectPostIntent(text) {
  const lower = text.toLowerCase();
  for (const intent of POST_INTENTS) {
    if (intent.keywords.some(k => lower.includes(k))) return intent.type;
  }
  return null;
}

function ChatBot() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I'm your AlumniConnect assistant. How can I help you today?",
      timestamp: new Date().toISOString(),
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const chatbotIconRef = useRef(null);
  const animationRef = useRef(null);
  const [showPostForm, setShowPostForm] = useState(null);
  const [postForm, setPostForm] = useState({
    content: "",
    media: null,
    job: { jobTitle: "", companyName: "", location: "", jobType: "", salary: "", requirements: "", deadline: "" },
    event: { eventName: "", eventDate: "", location: "", summary: "" },
    donation: { donationTitle: "", goal: "", purpose: "" },
  });
  const [postLoading, setPostLoading] = useState(false);
  const [postError, setPostError] = useState("");

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Debug environment variables on mount
  useEffect(() => {
    console.log('=== Environment Variables Debug ===');
    console.log('VITE_OPENROUTER_API_URL:', import.meta.env.VITE_OPENROUTER_API_URL);
    console.log('VITE_OPENROUTER_API_KEY exists:', !!import.meta.env.VITE_OPENROUTER_API_KEY);
    console.log('VITE_OPENROUTER_API_KEY length:', import.meta.env.VITE_OPENROUTER_API_KEY ? import.meta.env.VITE_OPENROUTER_API_KEY.length : 0);
    console.log('All env vars:', import.meta.env);
    console.log('==================================');
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleClearChat = () => {
    setMessages([
      {
        sender: "bot",
        text: "Hello! I'm your AlumniConnect assistant. How can I help you today?",
        timestamp: new Date().toISOString(),
      }
    ]);
  };

  const handleExportChat = () => {
    const chatText = messages.map(m =>
      `[${format(new Date(m.timestamp), "p, MMM d")}] ${m.sender === "user" ? "You" : "Bot"}: ${m.text}`
    ).join("\n\n");
    const blob = new Blob([chatText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "alumniconnect-chat.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const intent = detectPostIntent(inputText);
    if (intent) {
      setShowPostForm(intent);
      setMessages(prev => [...prev, { sender: "user", text: inputText, timestamp: new Date().toISOString() }]);
      setInputText("");
      return;
    }
    const userMessage = { sender: "user", text: inputText, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);
    
    try {
      // Check if OpenRouter API is configured
      const apiUrl = import.meta.env.VITE_OPENROUTER_API_URL;
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;
      
      // Debug logging
      console.log('API URL:', apiUrl);
      console.log('API Key exists:', !!apiKey);
      console.log('API Key length:', apiKey ? apiKey.length : 0);
      
      if (apiUrl && apiKey && apiUrl.trim() !== '' && apiKey.trim() !== '') {
        console.log('Using OpenRouter API...');
        
        // Test the API with a simple request first
        try {
          // Try the standard OpenRouter endpoint
          const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
              model: "google/gemini-2.5-flash",
              messages: [
                { role: "system", content: "You are an advanced helpful AI assistant. You can answer any question, whether it is about the AlumniConnect platform or any other topic. If the question is about AlumniConnect, provide platform-specific help. Otherwise, answer as a general AI assistant." },
                ...[...messages, userMessage].map((msg) => ({
                  role: msg.sender === "user" ? "user" : "assistant",
                  content: msg.text,
                })),
              ],
              max_tokens: 500,
              temperature: 0.7
            },
            {
              headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": window.location.origin,
                "X-Title": "AlumniConnect Chatbot"
              },
            }
          );
          console.log('API Response:', response.data);
          const aiText = response.data.choices?.[0]?.message?.content?.trim() || "Sorry, I couldn't get a response.";
          setMessages(prev => [...prev, { sender: "bot", text: aiText, timestamp: new Date().toISOString() }]);
        } catch (apiError) {
          console.error('API Error Details:', {
            status: apiError.response?.status,
            statusText: apiError.response?.statusText,
            data: apiError.response?.data,
            message: apiError.message
          });
          
          // If 404, try alternative endpoint
          if (apiError.response?.status === 404) {
            console.log('Trying alternative endpoint...');
            try {
              const altResponse = await axios.post(
                'https://api.openrouter.ai/v1/chat/completions',
                {
                  model: "google/gemini-2.5-flash",
                  messages: [
                    { role: "system", content: "You are an advanced helpful AI assistant. You can answer any question, whether it is about the AlumniConnect platform or any other topic. If the question is about AlumniConnect, provide platform-specific help. Otherwise, answer as a general AI assistant." },
                    ...[...messages, userMessage].map((msg) => ({
                      role: msg.sender === "user" ? "user" : "assistant",
                      content: msg.text,
                    })),
                  ],
                  max_tokens: 500,
                  temperature: 0.7
                },
                {
                  headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                    "HTTP-Referer": window.location.origin,
                    "X-Title": "AlumniConnect Chatbot"
                  },
                }
              );
              console.log('Alternative API Response:', altResponse.data);
              const aiText = altResponse.data.choices?.[0]?.message?.content?.trim() || "Sorry, I couldn't get a response.";
              setMessages(prev => [...prev, { sender: "bot", text: aiText, timestamp: new Date().toISOString() }]);
              return;
            } catch (altError) {
              console.error('Alternative endpoint also failed:', altError.response?.status);
            }
          }
          
          // Check if it's an authentication error
          if (apiError.response?.status === 401) {
            setMessages(prev => [...prev, { sender: "bot", text: "API authentication failed. Please check your API key.", timestamp: new Date().toISOString() }]);
          } else if (apiError.response?.status === 404) {
            setMessages(prev => [...prev, { sender: "bot", text: "OpenRouter API is currently unavailable. Using local responses instead.", timestamp: new Date().toISOString() }]);
            // Fallback to local response
            const localResponse = getLocalResponse(inputText.toLowerCase());
            setMessages(prev => [...prev, { sender: "bot", text: localResponse, timestamp: new Date().toISOString() }]);
          } else {
            // Fallback to local response
            const localResponse = getLocalResponse(inputText.toLowerCase());
            setMessages(prev => [...prev, { sender: "bot", text: localResponse, timestamp: new Date().toISOString() }]);
          }
        }
      } else {
        console.log('Using local response system...');
        // Use local response system
        const localResponse = getLocalResponse(inputText.toLowerCase());
        setMessages(prev => [...prev, { sender: "bot", text: localResponse, timestamp: new Date().toISOString() }]);
      }
    } catch (error) {
      console.error('Chatbot error:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url
      });
      // Fallback to local response if API fails
      const localResponse = getLocalResponse(inputText.toLowerCase());
      setMessages(prev => [...prev, { sender: "bot", text: localResponse, timestamp: new Date().toISOString() }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Local response system for when API is not available
  const getLocalResponse = (userInput) => {
    const responses = {
      // Greetings
      'hello': 'Hello! How can I help you today?',
      'hi': 'Hi there! What would you like to know?',
      'hey': 'Hey! I\'m here to help you.',
      
      // Platform questions
      'what is alumniconnect': 'AlumniConnect is a platform for alumni to stay connected, share opportunities, and network with each other.',
      'how does this work': 'AlumniConnect allows you to create posts, find jobs, attend events, and connect with other alumni. You can start by exploring the different sections!',
      'features': 'AlumniConnect features include: creating posts, job postings, event management, networking, and more!',
      
      // Navigation help
      'events': 'You can find events by clicking on the "Events" section. There you can see upcoming events and create new ones.',
      'jobs': 'Check out the "Jobs" section to find job opportunities or post new ones for other alumni.',
      'network': 'Visit the "Network" section to connect with other alumni and build your professional network.',
      'profile': 'You can edit your profile by going to the profile section. Update your information to help others connect with you.',
      
      // Post creation
      'create post': 'To create a post, you can use the post creation form. I can help you with that!',
      'post something': 'I can help you create a post. What type of post would you like to create?',
      
      // Help
      'help': 'I can help you with: navigating the platform, creating posts, finding events/jobs, and connecting with alumni. Or you can ask me anything else!',
      'support': 'For technical support, please contact the platform administrators.',
      
      // Default response
      'default': 'I\'m here to help you with AlumniConnect or any other question you have! Ask me anything.'
    };

    // Check for exact matches first
    for (const [key, response] of Object.entries(responses)) {
      if (userInput.includes(key)) {
        return response;
      }
    }

    // Check for partial matches
    if (userInput.includes('event')) return responses['events'];
    if (userInput.includes('job')) return responses['jobs'];
    if (userInput.includes('network') || userInput.includes('connect')) return responses['network'];
    if (userInput.includes('profile') || userInput.includes('settings')) return responses['profile'];
    if (userInput.includes('post') || userInput.includes('create')) return responses['create post'];
    if (userInput.includes('help') || userInput.includes('support')) return responses['help'];

    // For off-context questions, use a generic AI fallback
    // This is a simple placeholder; in a real app, you might call a public API or use a more advanced local model
    if (userInput.trim().length > 0) {
      return "I'm an AI assistant and can help with a wide range of questions! Please clarify your query or ask me anything.";
    }

    return responses['default'];
  };

  const handlePostFormSubmit = async (e) => {
    e.preventDefault();
    setPostLoading(true);
    setPostError("");
    try {
      const formData = new FormData();
      formData.append("postType", showPostForm);
      if (showPostForm === "regular") {
        formData.append("content", postForm.content);
        if (postForm.media) formData.append("media", postForm.media);
      } else if (showPostForm === "job") {
        formData.append("content", postForm.content);
        formData.append("jobDetails", JSON.stringify(postForm.job));
      } else if (showPostForm === "event") {
        formData.append("content", postForm.content);
        formData.append("eventDetails", JSON.stringify(postForm.event));
      } else if (showPostForm === "donation") {
        formData.append("content", postForm.content);
        formData.append("donationDetails", JSON.stringify(postForm.donation));
      }
      if (postForm.media && showPostForm !== "regular") formData.append("media", postForm.media);
      const response = await axios.post(
        `${import.meta.env.VITE_USER_API_URL}/create/post`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );
      setMessages(prev => [...prev, { sender: "bot", text: `✅ Your ${showPostForm} post was created successfully!`, timestamp: new Date().toISOString() }]);
      setShowPostForm(null);
      setPostForm({ content: "", media: null, job: { jobTitle: "", companyName: "", location: "", jobType: "", salary: "", requirements: "", deadline: "" }, event: { eventName: "", eventDate: "", location: "", summary: "" }, donation: { donationTitle: "", goal: "", purpose: "" } });
    } catch (err) {
      setPostError("Failed to create post. Please try again.");
    } finally {
      setPostLoading(false);
    }
  };

  // Determine if we should show the notification dot
  const [showNotification, setShowNotification] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  
  // Show welcome message on new pages
  useEffect(() => {
    // Check if we've shown the welcome message for this page
    const currentPath = location.pathname;
    const welcomeShownForPaths = JSON.parse(localStorage.getItem('chatbotWelcomeShown') || '{}');
    
    if (!welcomeShownForPaths[currentPath]) {
      // Mark this path as having shown the welcome
      welcomeShownForPaths[currentPath] = true;
      localStorage.setItem('chatbotWelcomeShown', JSON.stringify(welcomeShownForPaths));
      
      // Show notification for new page
      setShowNotification(true);
      
      // Auto-hide after 5 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
    }
  }, [location.pathname]);
  
  // Clear notification when chat is opened
  useEffect(() => {
    if (isOpen) {
      setShowNotification(false);
    }
  }, [isOpen]);
  
  // Animation for inactive state - show notification every 30 seconds
  useEffect(() => {
    if (!isOpen) {
      const interval = setInterval(() => {
        setShowNotification(true);
        
        // Auto-hide notification after 5 seconds
        setTimeout(() => {
          setShowNotification(false);
        }, 5000);
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [isOpen]);
  
  // GSAP animation for the chatbot icon
  useEffect(() => {
    if (chatbotIconRef.current) {
      // Kill any existing animation
      if (animationRef.current) {
        animationRef.current.kill();
      }
      
      // Create a floating animation
      animationRef.current = gsap.timeline({ repeat: -1, yoyo: true })
        .to(chatbotIconRef.current, { 
          y: -10, 
          duration: 1.5, 
          ease: "power1.inOut" 
        })
        .to(chatbotIconRef.current, { 
          y: 0, 
          duration: 1.5, 
          ease: "power1.inOut" 
        });
      
      // Add rotation for hover state
      if (isHovered && !isOpen) {
        gsap.to(chatbotIconRef.current, {
          rotation: 15,
          scale: 1.1,
          duration: 0.3,
          ease: "back.out"
        });
      } else {
        gsap.to(chatbotIconRef.current, {
          rotation: 0,
          scale: 1,
          duration: 0.3,
          ease: "back.out"
        });
      }
      
      // Add a wiggle effect when notification appears
      if (showNotification && !isOpen) {
        gsap.timeline()
          .to(chatbotIconRef.current, { 
            rotation: -10, 
            duration: 0.1,
            ease: "power1.inOut" 
          })
          .to(chatbotIconRef.current, { 
            rotation: 10, 
            duration: 0.1,
            ease: "power1.inOut" 
          })
          .to(chatbotIconRef.current, { 
            rotation: -5, 
            duration: 0.1,
            ease: "power1.inOut" 
          })
          .to(chatbotIconRef.current, { 
            rotation: 5, 
            duration: 0.1,
            ease: "power1.inOut" 
          })
          .to(chatbotIconRef.current, { 
            rotation: 0, 
            duration: 0.1,
            ease: "power1.inOut" 
          });
      }
    }
    
    return () => {
      if (animationRef.current) {
        animationRef.current.kill();
      }
    };
  }, [isHovered, isOpen, showNotification]);

  // Detect screen size
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Update the isMobile state when window is resized
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className={`fixed ${isMobile ? 'bottom-4 right-4' : 'bottom-5 right-5'} z-50`}>
      {/* Animated chat suggestion bubble - shows occasionally */}
      {showNotification && !isOpen && (
        <div className={`absolute bottom-16 right-0 bg-white p-2 sm:p-3 rounded-lg shadow-lg 
                       ${isMobile ? 'max-w-[calc(100vw-4rem)]' : 'max-w-xs'} 
                       animate-fade-in-up mb-2 border border-teal-100`}>
          <p className="text-xs sm:text-sm font-medium text-gray-700">
            {location.pathname === '/home' 
              ? 'Welcome to your feed!' 
              : location.pathname === '/network'
                ? 'Looking to connect with alumni?'
                : location.pathname === '/settings'
                  ? 'Need help updating your profile?'
                  : location.pathname === '/get-events'
                    ? 'Interested in upcoming events?'
                    : location.pathname === '/get-jobs'
                      ? 'Looking for career opportunities?'
                      : 'Need help with something?'
            }
          </p>
          <p className="text-xs text-gray-500">I'm here to assist you!</p>
          <div className="absolute -bottom-2 right-5 w-4 h-4 bg-white transform rotate-45 border-r border-b border-teal-100"></div>
        </div>
      )}
      
      {/* Chat toggle button */}
      <button
        onClick={toggleChat}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          ${isOpen ? "bg-transparent" : "bg-transparent"} 
          rounded-full flex items-center justify-center relative transition-all duration-300
        `}
        style={{
          boxShadow: isHovered && !isOpen ? "0 0 15px rgba(20, 184, 166, 0.5)" : "",
          width: isOpen ? "40px" : (isMobile ? "50px" : "60px"),
          height: isOpen ? "40px" : (isMobile ? "50px" : "60px")
        }}
      >
        {!isOpen ? (
          <div className="relative" ref={chatbotIconRef}>
            <img 
              src="/icons/chatbot.png" 
              alt="Chat assistant"
              className="w-full h-full object-contain"
            />
            
            {/* Notification dot */}
            {showNotification && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-ping"></span>
            )}
          </div>
        ) : (
          <X size={24} className="text-teal-600 animate-spin-once" />
        )}
      </button>

      {/* Chat window */}
      {isOpen && (
        <div className={
          `fixed z-50 bottom-4 right-4 \
          ${isMobile ? 'w-[calc(100vw-2rem)] max-w-[90vw]' : 'w-80 sm:w-96'} \
          bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden animate-fade-in-up flex flex-col max-h-[90vh]'`
        } style={{ height: 'min(90vh, 600px)' }}>
          {/* Chat header (fixed) */}
          <div className="bg-gradient-to-r from-teal-500 to-teal-600 text-white p-3 sm:p-4 flex justify-between items-center flex-shrink-0">
            <div>
              <h3 className="font-bold text-sm sm:text-base flex items-center">
                <span className="inline-block w-2 h-2 bg-green-300 rounded-full mr-2 animate-pulse"></span>
                AlumniConnect Assistant
              </h3>
              <p className="text-xs opacity-80">Ask me anything about the platform</p>
            </div>
            <div className="flex gap-2 items-center">
              <button
                onClick={handleClearChat}
                className="px-3 py-1 rounded-full border border-teal-200 bg-white text-teal-700 hover:bg-teal-50 hover:text-teal-900 transition-colors text-xs font-medium shadow-sm"
                style={{ minWidth: '70px' }}
              >
                Clear Chat
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white hover:bg-teal-600/50 rounded-full p-1.5 transition-colors">
                <X size={isMobile ? 16 : 18} />
              </button>
            </div>
          </div>
          {/* Scrollable content area (messages + form) */}
          <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`mb-4 ${
                  message.sender === "user" ? "text-right" : "text-left"
                } ${
                  index === messages.length - 1 ? "animate-fade-in-up" : ""
                }`}
              >
                <div className="flex items-end gap-2" style={{ justifyContent: message.sender === "user" ? "flex-end" : "flex-start" }}>
                  {message.sender === "bot" && (
                    <img src="/icons/chatbot.png" alt="Bot" className="w-8 h-8 rounded-full border border-gray-200 bg-white" />
                  )}
                  <div>
                    <div
                      className={`inline-block px-5 py-3 rounded-2xl shadow max-w-[85%] text-base font-normal transition-all duration-200
                        ${message.sender === "user"
                          ? "bg-teal-100 text-teal-900 border border-teal-200"
                          : "bg-white text-gray-900 border border-gray-200"}
                      `}
                      style={{ wordBreak: 'break-word', lineHeight: 1.7, fontSize: '1.05rem' }}
                    >
                      {message.sender === "bot" ? (
                        <ReactMarkdown
                          components={{
                            a: ({node, ...props}) => <a {...props} className="text-blue-700 underline hover:text-blue-900" target="_blank" rel="noopener noreferrer" style={{color: '#1a237e'}} />,
                            code: ({node, ...props}) => <code {...props} className="bg-gray-100 text-black px-1 rounded" style={{fontSize: '0.98em'}} />,
                            p: ({node, ...props}) => <p {...props} className="mb-2 last:mb-0 text-black" style={{color: '#111'}} />,
                            li: ({node, ...props}) => <li {...props} className="ml-4 list-disc text-black" style={{color: '#111'}} />,
                            strong: ({node, ...props}) => <strong {...props} className="text-black font-semibold" style={{color: '#111'}} />,
                            em: ({node, ...props}) => <em {...props} className="text-black italic" style={{color: '#111'}} />,
                          }}
                        >{message.text}</ReactMarkdown>
                      ) : (
                        message.text
                      )}
                    </div>
                    <div className="text-xs text-gray-600 mt-1 ml-1" style={{ fontWeight: 500 }}>
                      {format(new Date(message.timestamp), "p, MMM d")}
                    </div>
                  </div>
                  {message.sender === "user" && (
                    <img src="/icons/user.png" alt="You" className="w-8 h-8 rounded-full border border-gray-200 bg-white" onError={e => e.target.style.display='none'} />
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="mb-4 text-left animate-fade-in-up">
                <div className="inline-block px-5 py-3 rounded-2xl bg-white text-gray-500 border border-gray-200 shadow max-w-[85%] text-base font-normal">
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            {/* Post form: make max-h and scrollable if needed */}
            {showPostForm && (
              <form onSubmit={handlePostFormSubmit} className="mb-4 p-4 bg-white rounded-xl border border-gray-200 shadow max-h-80 overflow-y-auto" style={{ minWidth: 0 }}>
                <div className="mb-2 font-semibold text-gray-800 capitalize">Create a {showPostForm} post</div>
                <textarea
                  className="w-full border border-gray-300 rounded-md p-2 mb-2 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500 text-gray-900 bg-white"
                  rows={showPostForm === 'regular' ? 3 : 2}
                  placeholder="What's on your mind?"
                  value={postForm.content}
                  onChange={e => setPostForm(f => ({ ...f, content: e.target.value }))}
                  required
                  disabled={postLoading}
                />
                {showPostForm === 'regular' || showPostForm === 'media' ? (
                  <div className="mb-2">
                    <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
                      <Upload size={16} /> Attach image/video
                      <input type="file" accept="image/*,video/*" className="hidden" onChange={e => setPostForm(f => ({ ...f, media: e.target.files[0] }))} disabled={postLoading} />
                    </label>
                    {postForm.media && <div className="text-xs text-gray-600 mt-1">{postForm.media.name}</div>}
                  </div>
                ) : null}
                {showPostForm === 'job' && (
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Job Title*" value={postForm.job.jobTitle} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, jobTitle: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Company*" value={postForm.job.companyName} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, companyName: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Location*" value={postForm.job.location} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, location: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Job Type*" value={postForm.job.jobType} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, jobType: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Salary" value={postForm.job.salary} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, salary: e.target.value } }))} disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Requirements" value={postForm.job.requirements} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, requirements: e.target.value } }))} disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Deadline" value={postForm.job.deadline} onChange={e => setPostForm(f => ({ ...f, job: { ...f.job, deadline: e.target.value } }))} disabled={postLoading} />
                  </div>
                )}
                {showPostForm === 'event' && (
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Event Name*" value={postForm.event.eventName} onChange={e => setPostForm(f => ({ ...f, event: { ...f.event, eventName: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Date*" value={postForm.event.eventDate} onChange={e => setPostForm(f => ({ ...f, event: { ...f.event, eventDate: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Location*" value={postForm.event.location} onChange={e => setPostForm(f => ({ ...f, event: { ...f.event, location: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Summary" value={postForm.event.summary} onChange={e => setPostForm(f => ({ ...f, event: { ...f.event, summary: e.target.value } }))} disabled={postLoading} />
                  </div>
                )}
                {showPostForm === 'donation' && (
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Donation Title*" value={postForm.donation.donationTitle} onChange={e => setPostForm(f => ({ ...f, donation: { ...f.donation, donationTitle: e.target.value } }))} required disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Goal" value={postForm.donation.goal} onChange={e => setPostForm(f => ({ ...f, donation: { ...f.donation, goal: e.target.value } }))} disabled={postLoading} />
                    <input className="border p-2 rounded text-sm bg-white text-gray-900" placeholder="Purpose*" value={postForm.donation.purpose} onChange={e => setPostForm(f => ({ ...f, donation: { ...f.donation, purpose: e.target.value } }))} required disabled={postLoading} />
                  </div>
                )}
                {postError && <div className="text-red-600 text-xs mb-2">{postError}</div>}
                <div className="flex gap-2 mt-2">
                  <button type="button" className="px-3 py-1 rounded bg-gray-200 text-gray-700 hover:bg-gray-300" onClick={() => setShowPostForm(null)} disabled={postLoading}>Cancel</button>
                  <button type="submit" className="px-3 py-1 rounded bg-teal-600 text-white hover:bg-teal-700" disabled={postLoading}>{postLoading ? "Posting..." : "Post"}</button>
                </div>
              </form>
            )}
          </div>
          {/* Smart action buttons (fixed at bottom above input) */}
          {(() => {
            const lastBotMsg = messages.filter(m => m.sender === "bot").slice(-1)[0];
            const actions = getSmartActions(lastBotMsg);
            if (actions.length === 0) return null;
            return (
              <div className="flex flex-wrap gap-2 px-3 sm:px-4 py-2 bg-gray-50 border-t border-gray-100 flex-shrink-0">
                {actions.map((action, i) => (
                  <button
                    key={i}
                    onClick={action.action}
                    className="text-xs bg-teal-100 hover:bg-teal-200 text-teal-700 px-3 py-1.5 rounded-full transition-colors"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            );
          })()}
          {/* Input area (fixed at bottom) */}
          <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-2 sm:p-3 flex flex-shrink-0 bg-white">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your question..."
              className="flex-1 p-2 text-sm sm:text-base border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="bg-teal-500 text-white p-2 rounded-r-lg hover:bg-teal-600 transition-colors flex items-center justify-center"
              disabled={!inputText.trim() || isLoading}
            >
              <Send size={isMobile ? 16 : 20} className={inputText.trim() ? "transform transition-transform hover:translate-x-1" : ""} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default ChatBot;