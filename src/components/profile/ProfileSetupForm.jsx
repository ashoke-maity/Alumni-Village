import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown, AlertCircle, Upload, Plus, X,
  User, Mail, Phone, MapPin, Calendar, Briefcase,
  GraduationCap, Award, FileText, Link as LinkIcon
} from "lucide-react";

const ProfileSetupForm = ({ formData, setFormData, errors, handleInputChange, currentStep }) => {
  const [expandedSections, setExpandedSections] = useState({
    basicInfo: true,
    contactInfo: false,
    platformInfo: false,
    skills: false,
    academic: false,
    career: false,
    achievements: false,
    professional: false,
    contribution: false,
    faculty: false,
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  // Helper function to add array items
  const addArrayItem = (fieldName) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: [...(prev[fieldName] || []), ""]
    }));
  };

  const removeArrayItem = (fieldName, index) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].filter((_, i) => i !== index)
    }));
  };

  const updateArrayItem = (fieldName, index, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: prev[fieldName].map((item, i) => i === index ? value : item)
    }));
  };

  return (
    <div className="max-h-[600px] overflow-y-auto pr-2 space-y-4 custom-scrollbar">
      {/* COMMON PROFILE FIELDS - All Users */}

      {/* Basic Information */}
      <SectionHeader
        icon={<User className="w-5 h-5" />}
        title="Basic Information"
        isExpanded={expandedSections.basicInfo}
        onClick={() => toggleSection("basicInfo")}
      />
      <AnimatePresence>
        {expandedSections.basicInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profile Photo
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {formData.profilePhoto ? (
                      <img src={formData.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <button
                    type="button"
                    className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition"
                  >
                    <Upload className="w-4 h-4 inline mr-2" />
                    Upload Photo
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer-not-to-say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth {formData.collegeStatus === "alumni" && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contact Information */}
      <SectionHeader
        icon={<Phone className="w-5 h-5" />}
        title="Contact Information"
        isExpanded={expandedSections.contactInfo}
        onClick={() => toggleSection("contactInfo")}
      />
      <AnimatePresence>
        {expandedSections.contactInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="emailAddress"
                  value={formData.emailAddress || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alternate Email
                </label>
                <input
                  type="email"
                  name="alternateEmail"
                  value={formData.alternateEmail || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Address
                </label>
                <textarea
                  name="currentAddress"
                  value={formData.currentAddress || ""}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Permanent Address
                </label>
                <textarea
                  name="permanentAddress"
                  value={formData.permanentAddress || ""}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition resize-none"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Platform-Specific Information */}
      <SectionHeader
        icon={<Briefcase className="w-5 h-5" />}
        title="Platform Information"
        isExpanded={expandedSections.platformInfo}
        onClick={() => toggleSection("platformInfo")}
      />
      <AnimatePresence>
        {expandedSections.platformInfo && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  User Category / Role <span className="text-red-500">*</span>
                </label>
                <select
                  name="collegeStatus"
                  value={formData.collegeStatus || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                >
                  <option value="">Select</option>
                  <option value="student">Student</option>
                  <option value="alumni">Alumni</option>
                  <option value="faculty">Faculty</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bio / About Me <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="bio"
                  value={formData.bio || ""}
                  onChange={handleInputChange}
                  rows="4"
                  placeholder="Tell us about yourself (minimum 20 characters)"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition resize-none"
                />
                {errors.bio && (
                  <p className="mt-1 text-xs text-red-500">{errors.bio}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Social Media Links
                </label>
                <div className="space-y-2">
                  <input
                    type="url"
                    name="linkedIn"
                    value={formData.linkedIn || ""}
                    onChange={handleInputChange}
                    placeholder="LinkedIn URL"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                  />
                  <input
                    type="url"
                    name="github"
                    value={formData.github || ""}
                    onChange={handleInputChange}
                    placeholder="GitHub URL"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                  />
                  <input
                    type="url"
                    name="twitter"
                    value={formData.twitter || ""}
                    onChange={handleInputChange}
                    placeholder="Twitter URL"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                  />
                  <input
                    type="url"
                    name="portfolio"
                    value={formData.portfolio || ""}
                    onChange={handleInputChange}
                    placeholder="Portfolio Website"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skills & Interests */}
      <SectionHeader
        icon={<Award className="w-5 h-5" />}
        title="Skills & Interests"
        isExpanded={expandedSections.skills}
        onClick={() => toggleSection("skills")}
      />
      <AnimatePresence>
        {expandedSections.skills && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 pb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Technical Skills
                </label>
                <div className="space-y-2">
                  {(formData.technicalSkills || []).map((skill, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => updateArrayItem("technicalSkills", index, e.target.value)}
                        placeholder="Enter skill"
                        className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem("technicalSkills", index)}
                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem("technicalSkills")}
                    className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Skill
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Soft Skills
                </label>
                <div className="space-y-2">
                  {(formData.softSkills || []).map((skill, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => updateArrayItem("softSkills", index, e.target.value)}
                        placeholder="Enter skill"
                        className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      />
                      <button
                        type="button"
                        onClick={() => removeArrayItem("softSkills", index)}
                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addArrayItem("softSkills")}
                    className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Skill
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interests / Hobbies
                </label>
                <textarea
                  name="interests"
                  value={formData.interests || ""}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Domain Expertise
                </label>
                <input
                  type="text"
                  name="domainExpertise"
                  value={formData.domainExpertise || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., AI, ML, Design, Finance"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STUDENT-SPECIFIC FIELDS */}
      {formData.collegeStatus === "student" && (
        <>
          {/* Academic Information */}
          <SectionHeader
            icon={<GraduationCap className="w-5 h-5" />}
            title="Academic Information"
            isExpanded={expandedSections.academic}
            onClick={() => toggleSection("academic")}
          />
          <AnimatePresence>
            {expandedSections.academic && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 pb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Roll Number / Admission Number
                    </label>
                    <input
                      type="text"
                      name="rollNumber"
                      value={formData.rollNumber || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      College Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="collegeName"
                      value={formData.collegeName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                    />
                    {errors.collegeName && (
                      <p className="mt-1 text-xs text-red-500">{errors.collegeName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Department <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="department"
                      value={formData.department || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                    >
                      <option value="">Select Department</option>
                      <option value="CSE">Computer Science Engineering</option>
                      <option value="AIML">AI & Machine Learning</option>
                      <option value="ECE">Electronics & Communication</option>
                      <option value="Civil">Civil Engineering</option>
                      <option value="Mechanical">Mechanical Engineering</option>
                      <option value="EEE">Electrical & Electronics</option>
                    </select>
                    {errors.department && (
                      <p className="mt-1 text-xs text-red-500">{errors.department}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="course"
                      value={formData.course || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                    >
                      <option value="">Select Course</option>
                      <option value="B.Tech">B.Tech</option>
                      <option value="M.Tech">M.Tech</option>
                      <option value="MCA">MCA</option>
                      <option value="MBA">MBA</option>
                      <option value="BBA">BBA</option>
                      <option value="BCA">BCA</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Specialization
                    </label>
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Year of Admission <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="startingYear"
                        value={formData.startingYear || ""}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      >
                        <option value="">Select Year</option>
                        {years.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                      {errors.startingYear && (
                        <p className="mt-1 text-xs text-red-500">{errors.startingYear}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Expected Graduation Year <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="yearOfPassout"
                        value={formData.yearOfPassout || ""}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      >
                        <option value="">Select Year</option>
                        {years.map((year) => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                      {errors.yearOfPassout && (
                        <p className="mt-1 text-xs text-red-500">{errors.yearOfPassout}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Current Year / Semester
                      </label>
                      <input
                        type="text"
                        name="currentYear"
                        value={formData.currentYear || ""}
                        onChange={handleInputChange}
                        placeholder="e.g., 3rd Year, 5th Semester"
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Section / Batch
                      </label>
                      <input
                        type="text"
                        name="section"
                        value={formData.section || ""}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hostel / Day Scholar
                      </label>
                      <select
                        name="accommodation"
                        value={formData.accommodation || ""}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      >
                        <option value="">Select</option>
                        <option value="Hostel">Hostel</option>
                        <option value="Day Scholar">Day Scholar</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CGPA / GPA
                      </label>
                      <input
                        type="number"
                        name="cgpa"
                        value={formData.cgpa || ""}
                        onChange={handleInputChange}
                        step="0.01"
                        min="0"
                        max="10"
                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}

      {/* Note: This is a simplified version. The full implementation would include:
        - Academic Achievements section
        - Career Information section  
        - Emergency Contact section
        - Alumni-specific sections
        - Faculty-specific sections
      */}

      {/* Continue button would be outside this component */}
    </div>
  );
};

// Section Header Component
const SectionHeader = ({ icon, title, isExpanded, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
  >
    <div className="flex items-center gap-2">
      {icon}
      <span className="font-semibold text-gray-800">{title}</span>
    </div>
    <ChevronDown
      className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? "rotate-180" : ""}`}
    />
  </button>
);

export default ProfileSetupForm;
