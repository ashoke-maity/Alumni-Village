import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../apis/axios";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Calendar,

  ChevronLeft,
  Link as LinkIcon,
  BookOpen,
  CalendarDays,
} from "lucide-react";
import Header from "../components/layout/Header";
import MobileHeader from "../components/mobile/Header";
import { Skeleton } from "../components/shared";

function ViewProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Profile data
  const [profile, setProfile] = useState({
    FirstName: "",
    LastName: "",
    Email: "",
    Phone: "",
    Location: "",
    Title: "",
    Bio: "",
    PassoutYear: "",
    profileImage: "",
    phoneNumber: "",
    collegeName: "",
    collegeStatus: "",
    yearOfPassout: "",
    startingYear: "",
    department: "",
    dateOfJoining: "",
    Skills: [],
    Experience: [],
    Education: [],
    SocialLinks: {
      LinkedIn: "",
      GitHub: "",
      Twitter: "",
      Portfolio: ""
    }
  });

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          navigate("/");
          return;
        }

        const response = await axios.get(
          `${import.meta.env.VITE_USER_API_URL}/user/dashboard`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const userData = response.data.user;

        // Set default arrays if they don't exist
        userData.Skills = userData.Skills || [];
        userData.Experience = userData.Experience || [];
        userData.Education = userData.Education || [];
        userData.SocialLinks = userData.SocialLinks || {
          LinkedIn: "",
          GitHub: "",
          Twitter: "",
          Portfolio: ""
        };

        setProfile(userData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load your profile. Please try again.");
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  if (loading) {
    return (
      <>
        {isMobile ? <MobileHeader /> : <Header />}
        <div className="bg-gray-50 min-h-screen pb-20">
          <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              {/* Header Skeleton */}
              <div className="flex justify-between items-center mb-6">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-8 w-24" />
              </div>

              {/* Profile Image Skeleton */}
              <div className="mb-8">
                <Skeleton className="h-6 w-32 mb-4" />
                <div className="flex items-center">
                  <Skeleton className="w-24 h-24 rounded-full mr-6" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>

              {/* Basic Info Skeleton */}
              <div className="mb-8">
                <Skeleton className="h-6 w-40 mb-4" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-6 w-full" />
                  </div>
                  <div>
                    <Skeleton className="h-4 w-20 mb-1" />
                    <Skeleton className="h-6 w-full" />
                  </div>
                  <div className="md:col-span-2">
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                </div>
              </div>

              {/* Details Skeleton */}
              <div className="space-y-6">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>

            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        {isMobile ? <MobileHeader /> : <Header />}
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
            <div className="text-red-500 text-center mb-4">
              <h2 className="text-xl font-semibold mt-2">Error</h2>
            </div>
            <p className="text-gray-600 text-center">{error}</p>
            <div className="mt-6 flex justify-center">
              <button
                onClick={() => navigate("/home")}
                className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const initials = `${profile.FirstName?.[0] ?? ""}${profile.LastName?.[0] ?? ""
    }`.toUpperCase();

  return (
    <>
      {isMobile ? <MobileHeader /> : <Header />}
      <div className="bg-gray-50 min-h-screen pb-20">
        {/* Back Navigation */}


        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
              <button
                onClick={() => navigate("/home")}
                className="flex items-center text-gray-600 hover:text-red-600 transition-colors font-medium"
              >
                <ChevronLeft size={20} className="mr-1" />
                Go Back
              </button>
            </div>

            {/* Profile Image */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Profile Photo</h2>
              <div className="flex items-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center text-white font-bold text-2xl overflow-hidden mr-6">
                  {profile.profileImage && !imgError ? (
                    <img
                      src={profile.profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      crossOrigin="anonymous"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div>
                  <p className="text-sm text-gray-600">
                    {profile.profileImage ? "Profile photo uploaded" : "No profile photo"}
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Full Name
                  </label>
                  <p className="text-gray-800">
                    {profile.fullName || (profile.FirstName && profile.LastName ? `${profile.FirstName} ${profile.LastName}` : profile.FirstName || profile.LastName || "Not provided")}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Email
                  </label>
                  <p className="text-gray-800 flex items-center">
                    <Mail size={16} className="mr-2 text-gray-400" />
                    {profile.Email || profile.emailAddress || "Not provided"}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    Bio / About Me
                  </label>
                  <p className="text-gray-700 whitespace-pre-line">
                    {profile.Bio || profile.bio || "Not provided"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Personal Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                  <p className="text-gray-800">{profile.gender || "Not provided"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                  <p className="text-gray-800">{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : "Not provided"}</p>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Contact Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Current Address</label>
                  <p className="text-gray-800">{profile.currentAddress || "Not provided"}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Permanent Address</label>
                  <p className="text-gray-800">{profile.permanentAddress || "Not provided"}</p>
                </div>
              </div>
            </div>

            {/* College Information */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">College Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    College Name
                  </label>
                  <p className="text-gray-800 flex items-center">
                    <BookOpen size={16} className="mr-2 text-gray-400" />
                    {profile.collegeName || "Not provided"}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">
                    College Status
                  </label>
                  <p className="text-gray-800 flex items-center">
                    <GraduationCap size={16} className="mr-2 text-gray-400" />
                    {profile.collegeStatus ? profile.collegeStatus.charAt(0).toUpperCase() + profile.collegeStatus.slice(1) : "Not provided"}
                  </p>
                </div>
                {profile.collegeStatus === "student" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Starting Year
                      </label>
                      <p className="text-gray-800 flex items-center">
                        <CalendarDays size={16} className="mr-2 text-gray-400" />
                        {profile.yearOfAdmission || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        Department
                      </label>
                      <p className="text-gray-800 flex items-center">
                        <Briefcase size={16} className="mr-2 text-gray-400" />
                        {profile.department || "Not provided"}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Roll Number</label>
                      <p className="text-gray-800">{profile.rollNumber || "Not provided"}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Course</label>
                      <p className="text-gray-800">{profile.course || "Not provided"}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Specialization</label>
                      <p className="text-gray-800">{profile.specialization || "Not provided"}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Current Year / Semester</label>
                      <p className="text-gray-800">{profile.currentYear ? `${profile.currentYear}${profile.currentYear === 1 ? 'st' : profile.currentYear === 2 ? 'nd' : profile.currentYear === 3 ? 'rd' : 'th'} Year` : ""} {profile.semester ? `/ Semester ${profile.semester}` : ""}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">Expected Graduation Year</label>
                      <p className="text-gray-800">{profile.expectedGraduationYear || "Not provided"}</p>
                    </div>
                  </>
                )}

                {profile.collegeStatus !== "faculty" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Year of Passout
                    </label>
                    <p className="text-gray-800 flex items-center">
                      <CalendarDays size={16} className="mr-2 text-gray-400" />
                      {profile.yearOfPassout || "Not provided"}
                    </p>
                  </div>
                )}
                {profile.collegeStatus === "faculty" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">
                      Date of Joining
                    </label>
                    <p className="text-gray-800 flex items-center">
                      <CalendarDays size={16} className="mr-2 text-gray-400" />
                      {profile.dateOfJoining ? new Date(profile.dateOfJoining).toLocaleDateString() : "Not provided"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Skills & Interests</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Technical Skills</label>
                  {Array.isArray(profile.technicalSkills) && profile.technicalSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.technicalSkills.map((skill, i) => (
                        <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Soft Skills</label>
                  {Array.isArray(profile.softSkills) && profile.softSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {profile.softSkills.map((skill, i) => (
                        <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Interests</label>
                  <p className="text-gray-800">{profile.interests || "Not provided"}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Domain Expertise</label>
                  <p className="text-gray-800">{profile.domainExpertise || "Not provided"}</p>
                </div>
              </div>
            </div>

            {profile.collegeStatus === "student" && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Other Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Internship Experience</label>
                    <p className="text-gray-800">{profile.internshipExperience || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Looking For</label>
                    {Array.isArray(profile.lookingFor) && profile.lookingFor.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.lookingFor.map((item, i) => (
                          <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">{item}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-800">Not provided</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Emergency Contact Name</label>
                    <p className="text-gray-800">{profile.emergencyContactName || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Emergency Contact Relationship</label>
                    <p className="text-gray-800">{profile.emergencyContactRelation || "Not provided"}</p>
                  </div>
                </div>
              </div>
            )}

            {profile.collegeStatus === "alumni" && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Education Background</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Roll Number</label>
                    <p className="text-gray-800">{profile.rollNumber || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Graduation Year</label>
                    <p className="text-gray-800">{profile.yearOfPassout || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Department & Specialization</label>
                    <p className="text-gray-800">{profile.department || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Course Completed</label>
                    <p className="text-gray-800">{profile.course || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Achievements During College</label>
                    <p className="text-gray-800">{profile.achievementsDuringCollege || "Not provided"}</p>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-gray-800 mb-4">Professional Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Current Job Status</label>
                    <p className="text-gray-800">{profile.currentJobStatus ? profile.currentJobStatus.charAt(0).toUpperCase() + profile.currentJobStatus.slice(1) : "Not provided"}</p>
                  </div>
                  {profile.currentJobStatus === "employed" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Company Name</label>
                        <p className="text-gray-800">{profile.currentCompanyName || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Job Title</label>
                        <p className="text-gray-800">{profile.jobTitle || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Industry</label>
                        <p className="text-gray-800">{profile.industry || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Years of Experience</label>
                        <p className="text-gray-800">{profile.yearsOfExperience !== undefined && profile.yearsOfExperience !== null && profile.yearsOfExperience !== "" ? profile.yearsOfExperience : "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Office Location</label>
                        <p className="text-gray-800">{profile.officeLocation || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Employment Type</label>
                        <p className="text-gray-800">{profile.employmentType || "Not provided"}</p>
                      </div>
                    </>
                  )}
                  {profile.currentJobStatus === "entrepreneur" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Startup/Company Name</label>
                        <p className="text-gray-800">{profile.startupName || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Role</label>
                        <p className="text-gray-800">{profile.startupRole || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Website</label>
                        {profile.startupWebsite ? (
                          <a href={profile.startupWebsite} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 flex items-center">
                            <LinkIcon size={16} className="mr-2" />
                            {profile.startupWebsite}
                          </a>
                        ) : (
                          <p className="text-gray-800">Not provided</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Startup Domain</label>
                        <p className="text-gray-800">{profile.startupDomain || "Not provided"}</p>
                      </div>
                    </>
                  )}
                  {profile.currentJobStatus === "higherStudies" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">University Name</label>
                        <p className="text-gray-800">{profile.universityName || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Country</label>
                        <p className="text-gray-800">{profile.country || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Course/Program</label>
                        <p className="text-gray-800">{profile.courseProgram || "Not provided"}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Thesis/Research Area</label>
                        <p className="text-gray-800">{profile.thesisResearchArea || "Not provided"}</p>
                      </div>
                    </>
                  )}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Professional Summary</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.professionalSummary || "Not provided"}</p>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-gray-800 mb-4 mt-6">Contribution & Engagement</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Available For</label>
                    {Array.isArray(profile.availableFor) && profile.availableFor.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.availableFor.map((item, i) => (
                          <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">{item}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-800">Not provided</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {profile.collegeStatus === "faculty" && (
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Professional Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Employee ID</label>
                    <p className="text-gray-800">{profile.employeeId || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Designation</label>
                    <p className="text-gray-800">{profile.designation || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Years of Experience</label>
                    <p className="text-gray-800">{profile.yearsOfExperienceFaculty !== undefined && profile.yearsOfExperienceFaculty !== null && profile.yearsOfExperienceFaculty !== "" ? profile.yearsOfExperienceFaculty : "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Joining Year</label>
                    <p className="text-gray-800">{profile.joiningYear !== undefined && profile.joiningYear !== null && profile.joiningYear !== "" ? profile.joiningYear : "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Highest Qualification</label>
                    <p className="text-gray-800">{profile.highestQualification || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Specialization</label>
                    <p className="text-gray-800">{profile.specialization || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Office Room Number</label>
                    <p className="text-gray-800">{profile.officeRoomNumber || "Not provided"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500 mb-1">Consultation Hours</label>
                    <p className="text-gray-800">{profile.consultationHours || "Not provided"}</p>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-gray-800 mb-4">Academic & Research</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Subjects Taught</label>
                    {Array.isArray(profile.subjectsTaught) && profile.subjectsTaught.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.subjectsTaught.map((subj, i) => (
                          <span key={i} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-full text-sm">{subj}</span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-800">Not provided</p>
                    )}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Areas of Expertise</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.areasOfExpertise || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Research Publications</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.researchPublications || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Books Authored</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.booksAuthored || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Patents</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.patents || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Projects Guided</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.projectsGuided || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Funded Projects</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.fundedProjects || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Research Interests</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.researchInterests || "Not provided"}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-500 mb-1">Professional Memberships (IEEE, ACM, etc.)</label>
                    <p className="text-gray-800 whitespace-pre-line">{profile.professionalMemberships || "Not provided"}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Social Links</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">LinkedIn</label>
                  {profile.linkedin ? (
                    <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 flex items-center">
                      <LinkIcon size={16} className="mr-2" />
                      {profile.linkedin}
                    </a>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">GitHub</label>
                  {profile.github ? (
                    <a href={profile.github} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 flex items-center">
                      <LinkIcon size={16} className="mr-2" />
                      {profile.github}
                    </a>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Twitter</label>
                  {profile.twitter ? (
                    <a href={profile.twitter} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 flex items-center">
                      <LinkIcon size={16} className="mr-2" />
                      {profile.twitter}
                    </a>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Portfolio Website</label>
                  {profile.portfolioWebsite ? (
                    <a href={profile.portfolioWebsite} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 flex items-center">
                      <LinkIcon size={16} className="mr-2" />
                      {profile.portfolioWebsite}
                    </a>
                  ) : (
                    <p className="text-gray-800">Not provided</p>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default ViewProfile;

