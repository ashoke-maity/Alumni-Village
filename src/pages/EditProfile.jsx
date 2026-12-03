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
  Save,
  XCircle,
  Plus,
  Trash2,
  Upload,
  ChevronLeft
} from "lucide-react";
import Header from "../components/layout/Header";
import MobileHeader from "../components/mobile/Header";
import { useSystemControls } from "../context/SystemControlsContext";

function EditProfile() {
  const navigate = useNavigate();
  const { controls } = useSystemControls();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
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
    gender: "",
    dateOfBirth: "",
    permanentAddress: "",
    currentAddress: "",
    alternateEmail: "",

    // Student fields
    rollNumber: "",
    course: "",
    specialization: "",
    currentYear: "",
    semester: "",
    section: "",
    batch: "",
    accommodation: "",
    cgpa: "",
    internshipExperience: "",
    emergencyContactName: "",
    emergencyContactNumber: "",
    emergencyContactRelation: "",

    // Alumni fields
    currentJobStatus: "",
    companyName: "",
    jobTitle: "",
    industry: "",
    yearsOfExperience: "",
    officeLocation: "",
    employmentType: "",
    professionalSummary: "",

    // Faculty fields
    employeeId: "",
    designation: "",
    highestQualification: "",
    officeRoomNumber: "",
    consultationHours: "",
    areasOfExpertise: "",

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

  // For adding new items
  const [newSkill, setNewSkill] = useState("");
  const [newExperience, setNewExperience] = useState({
    company: "",
    title: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    description: ""
  });
  const [newEducation, setNewEducation] = useState({
    school: "",
    degree: "",
    fieldOfStudy: "",
    startYear: "",
    endYear: ""
  });

  // Profile image handling
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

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

        // Map flat backend fields to structured state
        const mappedProfile = {
          ...userData,
          // Handle casing and field mapping
          Bio: userData.bio || userData.Bio || "",
          Location: userData.currentAddress || userData.officeLocation || userData.Location || "",
          Title: userData.jobTitle || userData.designation || userData.Title || "",
          PassoutYear: userData.yearOfPassout || userData.expectedGraduationYear || userData.PassoutYear || "",

          // Common
          gender: userData.gender || "",
          dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth).toISOString().split('T')[0] : "",
          permanentAddress: userData.permanentAddress || "",
          currentAddress: userData.currentAddress || "",
          alternateEmail: userData.alternateEmail || "",

          // Student
          rollNumber: userData.rollNumber || "",
          course: userData.course || "",
          specialization: userData.specialization || "",
          currentYear: userData.currentYear || "",
          semester: userData.semester || "",
          section: userData.section || "",
          batch: userData.batch || "",
          accommodation: userData.accommodation || "",
          cgpa: userData.cgpa || "",
          internshipExperience: userData.internshipExperience || "",
          emergencyContactName: userData.emergencyContactName || "",
          emergencyContactNumber: userData.emergencyContactNumber || "",
          emergencyContactRelation: userData.emergencyContactRelationship || "",

          // Alumni
          currentJobStatus: userData.currentJobStatus || "",
          companyName: userData.companyName || "",
          jobTitle: userData.jobTitle || "",
          industry: userData.industry || "",
          yearsOfExperience: userData.yearsOfExperience || "",
          officeLocation: userData.officeLocation || "",
          employmentType: userData.employmentType || "",
          professionalSummary: userData.professionalSummary || "",

          // Faculty
          employeeId: userData.employeeId || "",
          designation: userData.designation || "",
          highestQualification: userData.highestQualification || "",
          officeRoomNumber: userData.officeRoomNumber || "",
          consultationHours: userData.consultationHours || "",
          areasOfExpertise: userData.areasOfExpertise || "",

          // Map Skills (combine technical and soft skills if Skills array is empty)
          Skills: userData.Skills && userData.Skills.length > 0
            ? userData.Skills
            : [
              ...(userData.technicalSkills || []),
              ...(userData.softSkills || [])
            ].filter(Boolean),

          // Map SocialLinks
          SocialLinks: {
            LinkedIn: userData.linkedIn || userData.SocialLinks?.LinkedIn || "",
            GitHub: userData.github || userData.SocialLinks?.GitHub || "",
            Twitter: userData.twitter || userData.SocialLinks?.Twitter || "",
            Portfolio: userData.portfolio || userData.portfolioWebsite || userData.SocialLinks?.Portfolio || ""
          },

          // Synthesize Experience from flat fields if Experience array is empty
          Experience: userData.Experience && userData.Experience.length > 0
            ? userData.Experience
            : (userData.companyName || userData.startupName)
              ? [{
                company: userData.companyName || userData.startupName || "",
                title: userData.jobTitle || userData.startupRole || "",
                location: userData.officeLocation || "",
                description: userData.professionalSummary || userData.industry || "",
                current: !!userData.currentJobStatus, // Assume current if status exists
              }]
              : [],

          // Synthesize Education from flat fields if Education array is empty
          Education: userData.Education && userData.Education.length > 0
            ? userData.Education
            : (userData.collegeName || userData.universityName)
              ? [{
                school: userData.collegeName || "",
                degree: userData.course || userData.highestQualification || "",
                fieldOfStudy: userData.department || userData.specialization || "",
                endYear: userData.yearOfPassout || userData.expectedGraduationYear || "",
              }]
              : []
        };

        // Add Higher Studies as a second education entry if it exists
        if (userData.universityName && (!userData.Education || userData.Education.length === 0)) {
          mappedProfile.Education.push({
            school: userData.universityName,
            degree: userData.higherStudiesCourse || "",
            fieldOfStudy: userData.thesisArea || "",
            location: userData.universityCountry || "",
          });
        }

        setProfile(mappedProfile);
        setImagePreview(userData.profileImage);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Failed to load your profile. Please try again.");
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Handle nested properties
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setProfile({
        ...profile,
        [parent]: {
          ...profile[parent],
          [child]: value
        }
      });
    } else {
      setProfile({
        ...profile,
        [name]: value
      });
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setError("File size should be less than 10MB");
        return;
      }
      setError(null);
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Skills handlers
  const addSkill = () => {
    if (newSkill.trim() !== "") {
      setProfile({
        ...profile,
        Skills: [...profile.Skills, newSkill.trim()]
      });
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    const updatedSkills = [...profile.Skills];
    updatedSkills.splice(index, 1);
    setProfile({
      ...profile,
      Skills: updatedSkills
    });
  };

  // Experience handlers
  const handleExperienceChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewExperience({
      ...newExperience,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const addExperience = () => {
    if (newExperience.company && newExperience.title) {
      setProfile({
        ...profile,
        Experience: [...profile.Experience, { ...newExperience }]
      });
      setNewExperience({
        company: "",
        title: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: ""
      });
    }
  };

  const removeExperience = (index) => {
    const updatedExperience = [...profile.Experience];
    updatedExperience.splice(index, 1);
    setProfile({
      ...profile,
      Experience: updatedExperience
    });
  };

  // Education handlers
  const handleEducationChange = (e) => {
    const { name, value } = e.target;
    setNewEducation({
      ...newEducation,
      [name]: value
    });
  };

  const addEducation = () => {
    if (newEducation.school && newEducation.degree) {
      setProfile({
        ...profile,
        Education: [...profile.Education, { ...newEducation }]
      });
      setNewEducation({
        school: "",
        degree: "",
        fieldOfStudy: "",
        startYear: "",
        endYear: ""
      });
    }
  };

  const removeEducation = (index) => {
    const updatedEducation = [...profile.Education];
    updatedEducation.splice(index, 1);
    setProfile({
      ...profile,
      Education: updatedEducation
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!controls.user_profile_updates_enabled) {
      setError("Profile editing has been temporarily disabled by the Super Admin.");
      return;
    }
    setSaving(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");

      // Create form data for file upload
      const formData = new FormData();

      // Add profile image if changed
      if (imageFile) {
        formData.append("profileImage", imageFile);
      }

      // Add profile data
      formData.append("profileData", JSON.stringify(profile));

      const response = await axios.put(
        `${import.meta.env.VITE_USER_API_URL}/user/profile/update`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          },
        }
      );

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate("/profile");
        }, 2000);
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.response?.data?.message || err.response?.data?.msg || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        {isMobile ? <MobileHeader /> : <Header />}
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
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
              <h1 className="text-2xl font-bold text-gray-800">Edit Profile</h1>
              <button
                onClick={() => navigate("/profile")}
                className="flex items-center text-gray-600 hover:text-red-600 transition-colors font-medium"
              >
                <ChevronLeft size={20} className="mr-1" />
                Back to Profile
              </button>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-md mb-6">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 text-green-700 p-4 rounded-md mb-6">
                Profile updated successfully! Redirecting...
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Profile Image */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Profile Photo</h2>
                <div className="flex items-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold text-2xl overflow-hidden mr-6">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div>
                    <label className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md cursor-pointer inline-flex items-center transition-colors">
                      <Upload size={18} className="mr-2" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm text-gray-500 mt-2">
                      JPG, PNG or GIF. Max size 2MB.
                    </p>
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="FirstName"
                      value={profile.FirstName}
                      onChange={handleInputChange}
                      required
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="LastName"
                      value={profile.LastName}
                      onChange={handleInputChange}
                      required
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="Email"
                      value={profile.Email}
                      onChange={handleInputChange}
                      required
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="Phone"
                      value={profile.Phone || ""}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      name="Location"
                      value={profile.Location || ""}
                      onChange={handleInputChange}
                      placeholder="City, Country"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      name="PassoutYear"
                      value={profile.PassoutYear || ""}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Professional Title
                    </label>
                    <input
                      type="text"
                      name="Title"
                      value={profile.Title || ""}
                      onChange={handleInputChange}
                      placeholder="e.g. Software Engineer at Google"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bio
                    </label>
                    <textarea
                      name="Bio"
                      value={profile.Bio || ""}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Tell us about yourself"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Personal Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={profile.gender || ""}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={profile.dateOfBirth || ""}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Permanent Address
                    </label>
                    <textarea
                      name="permanentAddress"
                      value={profile.permanentAddress || ""}
                      onChange={handleInputChange}
                      rows="2"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    ></textarea>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Address
                    </label>
                    <textarea
                      name="currentAddress"
                      value={profile.currentAddress || ""}
                      onChange={handleInputChange}
                      rows="2"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    ></textarea>
                  </div>
                </div>
              </div>

              {/* Academic / Professional Status Information */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Academic & Professional Status</h2>

                {/* Status Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Status at College
                  </label>
                  <select
                    name="collegeStatus"
                    value={profile.collegeStatus || ""}
                    onChange={handleInputChange}
                    disabled
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500 bg-gray-100 cursor-not-allowed"
                  >
                    <option value="">Select Status</option>
                    <option value="student">Student</option>
                    <option value="alumni">Alumni</option>
                    <option value="faculty">Faculty</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Status cannot be changed as it is verified by admin.</p>
                </div>

                {/* Student Fields */}
                {profile.collegeStatus === "student" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number</label>
                      <input
                        type="text"
                        name="rollNumber"
                        value={profile.rollNumber || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                      <input
                        type="text"
                        name="course"
                        value={profile.course || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                      <input
                        type="text"
                        name="department"
                        value={profile.department || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Semseter</label>
                      <input
                        type="text"
                        name="semester"
                        value={profile.semester || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Year</label>
                      <input
                        type="text"
                        name="currentYear"
                        value={profile.currentYear || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                      <input
                        type="text"
                        name="section"
                        value={profile.section || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CGPA</label>
                      <input
                        type="number"
                        step="0.01"
                        name="cgpa"
                        value={profile.cgpa || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Batch</label>
                      <input
                        type="text"
                        name="batch"
                        value={profile.batch || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                )}

                {/* Alumni Fields */}
                {profile.collegeStatus === "alumni" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Current Job Status</label>
                      <input
                        type="text"
                        name="currentJobStatus"
                        value={profile.currentJobStatus || ""}
                        onChange={handleInputChange}
                        placeholder="e.g. Employed, Seeking, Entrepreneur"
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                      <input
                        type="text"
                        name="companyName"
                        value={profile.companyName || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                      <input
                        type="text"
                        name="industry"
                        value={profile.industry || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
                      <input
                        type="number"
                        name="yearsOfExperience"
                        value={profile.yearsOfExperience || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                )}

                {/* Faculty Fields */}
                {profile.collegeStatus === "faculty" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
                      <input
                        type="text"
                        name="employeeId"
                        value={profile.employeeId || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                      <input
                        type="text"
                        name="designation"
                        value={profile.designation || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                      <input
                        type="text"
                        name="department"
                        value={profile.department || ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date of Joining</label>
                      <input
                        type="date"
                        name="dateOfJoining"
                        value={profile.dateOfJoining ? new Date(profile.dateOfJoining).toISOString().split('T')[0] : ""}
                        onChange={handleInputChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Areas of Expertise</label>
                      <input
                        type="text"
                        name="areasOfExpertise"
                        value={profile.areasOfExpertise || ""}
                        onChange={handleInputChange}
                        placeholder="e.g. Machine Learning, Data Structures"
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Social Links */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Social Links</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      LinkedIn
                    </label>
                    <input
                      type="url"
                      name="SocialLinks.LinkedIn"
                      value={profile.SocialLinks?.LinkedIn || ""}
                      onChange={handleInputChange}
                      placeholder="https://linkedin.com/in/yourusername"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      GitHub
                    </label>
                    <input
                      type="url"
                      name="SocialLinks.GitHub"
                      value={profile.SocialLinks?.GitHub || ""}
                      onChange={handleInputChange}
                      placeholder="https://github.com/yourusername"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Twitter
                    </label>
                    <input
                      type="url"
                      name="SocialLinks.Twitter"
                      value={profile.SocialLinks?.Twitter || ""}
                      onChange={handleInputChange}
                      placeholder="https://twitter.com/yourusername"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Portfolio Website
                    </label>
                    <input
                      type="url"
                      name="SocialLinks.Portfolio"
                      value={profile.SocialLinks?.Portfolio || ""}
                      onChange={handleInputChange}
                      placeholder="https://yourwebsite.com"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    />
                  </div>
                </div>
              </div>

              {/* Skills */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Skills</h2>

                <div className="flex flex-wrap gap-2 mb-4">
                  {profile.Skills.map((skill, index) => (
                    <div
                      key={index}
                      className="bg-red-50 text-red-700 px-3 py-1.5 rounded-full flex items-center"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="ml-2 text-red-500 hover:text-red-700"
                      >
                        <XCircle size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill"
                    className="flex-1 p-2 border border-gray-300 rounded-l-md focus:ring-red-500 focus:border-red-500"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-r-md transition-colors"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              {/* Experience */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Experience</h2>

                {/* Existing Experience Items */}
                {profile.Experience.length > 0 && (
                  <div className="mb-6 space-y-4">
                    {profile.Experience.map((exp, index) => (
                      <div key={index} className="border border-gray-200 rounded-md p-4 relative">
                        <button
                          type="button"
                          onClick={() => removeExperience(index)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                        <h3 className="font-medium text-gray-800">{exp.title}</h3>
                        <p className="text-gray-600">{exp.company}</p>
                        {exp.location && <p className="text-gray-500 text-sm">{exp.location}</p>}
                        {(exp.startDate || exp.endDate) && (
                          <p className="text-gray-500 text-sm">
                            {exp.startDate} {exp.endDate && !exp.current ? `- ${exp.endDate}` : exp.current ? "- Present" : ""}
                          </p>
                        )}
                        {exp.description && <p className="text-gray-600 mt-2">{exp.description}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add New Experience Form */}
                <div className="border border-gray-200 rounded-md p-4">
                  <h3 className="font-medium text-gray-800 mb-3">Add New Experience</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company *
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={newExperience.company}
                        onChange={handleExperienceChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Title *
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={newExperience.title}
                        onChange={handleExperienceChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={newExperience.location}
                        onChange={handleExperienceChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="flex items-center mt-4">
                      <input
                        type="checkbox"
                        id="current-position"
                        name="current"
                        checked={newExperience.current}
                        onChange={handleExperienceChange}
                        className="h-4 w-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                      />
                      <label htmlFor="current-position" className="ml-2 text-sm text-gray-700">
                        I currently work here
                      </label>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date
                      </label>
                      <input
                        type="text"
                        name="startDate"
                        placeholder="MM/YYYY"
                        value={newExperience.startDate}
                        onChange={handleExperienceChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        End Date
                      </label>
                      <input
                        type="text"
                        name="endDate"
                        placeholder="MM/YYYY or leave blank if current"
                        value={newExperience.endDate}
                        onChange={handleExperienceChange}
                        disabled={newExperience.current}
                        className={`w-full p-2 border border-gray-300 rounded-md ${newExperience.current ? 'bg-gray-100' : ''}`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={newExperience.description}
                        onChange={handleExperienceChange}
                        rows="3"
                        className="w-full p-2 border border-gray-300 rounded-md"
                      ></textarea>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addExperience}
                    className="mt-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors inline-flex items-center"
                  >
                    <Plus size={18} className="mr-1" />
                    Add Experience
                  </button>
                </div>
              </div>

              {/* Education */}
              <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Education</h2>

                {/* Existing Education Items */}
                {profile.Education.length > 0 && (
                  <div className="mb-6 space-y-4">
                    {profile.Education.map((edu, index) => (
                      <div key={index} className="border border-gray-200 rounded-md p-4 relative">
                        <button
                          type="button"
                          onClick={() => removeEducation(index)}
                          className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={16} />
                        </button>
                        <h3 className="font-medium text-gray-800">{edu.school}</h3>
                        <p className="text-gray-600">{edu.degree}</p>
                        {edu.fieldOfStudy && <p className="text-gray-500 text-sm">{edu.fieldOfStudy}</p>}
                        {(edu.startYear || edu.endYear) && (
                          <p className="text-gray-500 text-sm">
                            {edu.startYear} {edu.endYear ? `- ${edu.endYear}` : ""}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add New Education Form */}
                <div className="border border-gray-200 rounded-md p-4">
                  <h3 className="font-medium text-gray-800 mb-3">Add New Education</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        School *
                      </label>
                      <input
                        type="text"
                        name="school"
                        value={newEducation.school}
                        onChange={handleEducationChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Degree *
                      </label>
                      <input
                        type="text"
                        name="degree"
                        value={newEducation.degree}
                        onChange={handleEducationChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Field of Study
                      </label>
                      <input
                        type="text"
                        name="fieldOfStudy"
                        value={newEducation.fieldOfStudy}
                        onChange={handleEducationChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Start Year
                        </label>
                        <input
                          type="text"
                          name="startYear"
                          value={newEducation.startYear}
                          onChange={handleEducationChange}
                          className="w-full p-2 border border-gray-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Year
                        </label>
                        <input
                          type="text"
                          name="endYear"
                          value={newEducation.endYear}
                          onChange={handleEducationChange}
                          className="w-full p-2 border border-gray-300 rounded-md"
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={addEducation}
                    className="mt-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md transition-colors inline-flex items-center"
                  >
                    <Plus size={18} className="mr-1" />
                    Add Education
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-md transition-colors flex items-center"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin h-5 w-5 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} className="mr-2" />
                      Save Profile
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div >
      </div >
    </>
  );
};

export default EditProfile;
