import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Plus, X, User, Mail, Phone, MapPin, Calendar, Briefcase, GraduationCap, Award, FileText } from "lucide-react";

// Helper function to get step title
const getStepTitle = (step, collegeStatus) => {
  if (step === 1) return "Basic Information";
  if (step === 2) return "Contact Information";
  if (step === 3) return "Platform Information";
  if (step === 4) return "Skills & Interests";
  
  if (collegeStatus === "student") {
    if (step === 5) return "Academic Information";
    if (step === 6) return "Academic Achievements";
    if (step === 7) return "Career Information";
    if (step === 8) return "Emergency Contact";
  }
  
  if (collegeStatus === "alumni") {
    if (step === 5) return "Education Background";
    if (step === 6) return "Professional Information";
    if (step === 7) return "Contribution & Engagement";
    if (step === 8) return "Additional Information";
  }
  
  if (collegeStatus === "faculty") {
    if (step === 5) return "Professional Information";
    if (step === 6) return "Academic & Research";
  }
  
  return "Profile Setup";
};

const ComprehensiveProfileForm = ({
  formData,
  setFormData,
  errors,
  handleInputChange,
  profileStep,
  totalSteps,
  nextStep,
  prevStep,
  addArrayItem,
  removeArrayItem,
  updateArrayItem,
  years,
}) => {
  const renderStepContent = () => {
    // Step 1: Basic Information
    if (profileStep === 1) {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName || ""}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Profile Photo
            </label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {formData.profilePhoto ? (
                  <img src={formData.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <input
                type="file"
                name="profilePhoto"
                accept="image/*"
                onChange={handleInputChange}
                className="hidden"
                id="profilePhoto"
              />
              <label
                htmlFor="profilePhoto"
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition cursor-pointer"
              >
                <Upload className="w-4 h-4 inline mr-2" />
                Upload Photo
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>
        </div>
      );
    }

    // Step 2: Contact Information
    if (profileStep === 2) {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="contactNumber"
              value={formData.contactNumber || ""}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
              rows="2"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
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
              rows="2"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
            />
          </div>
        </div>
      );
    }

    // Step 3: Platform Information
    if (profileStep === 3) {
      return (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User Category / Role <span className="text-red-500">*</span>
            </label>
            <select
              name="collegeStatus"
              value={formData.collegeStatus || ""}
              onChange={(e) => {
                handleInputChange(e);
                // Reset to step 1 of profile if user changes role
                if (profileStep > 4) {
                  // Could navigate to step 1 if needed
                }
              }}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
            >
              <option value="">Select</option>
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
              <option value="faculty">Faculty</option>
            </select>
            {errors.collegeStatus && (
              <p className="mt-1 text-xs text-red-500">{errors.collegeStatus}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio / About Me <span className="text-red-500">*</span>
            </label>
            <textarea
              name="bio"
              value={formData.bio || ""}
              onChange={handleInputChange}
              rows="3"
              placeholder="Tell us about yourself (minimum 20 characters)"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              <input
                type="url"
                name="github"
                value={formData.github || ""}
                onChange={handleInputChange}
                placeholder="GitHub URL"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              <input
                type="url"
                name="twitter"
                value={formData.twitter || ""}
                onChange={handleInputChange}
                placeholder="Twitter URL"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              <input
                type="url"
                name="portfolio"
                value={formData.portfolio || ""}
                onChange={handleInputChange}
                placeholder="Portfolio Website"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>
        </div>
      );
    }

    // Step 4: Skills & Interests
    if (profileStep === 4) {
      return (
        <div className="space-y-4">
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
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem("technicalSkills", index)}
                    className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("technicalSkills")}
                className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add Technical Skill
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
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeArrayItem("softSkills", index)}
                    className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem("softSkills")}
                className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Add Soft Skill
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
              rows="2"
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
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
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
            />
          </div>
        </div>
      );
    }

    // STUDENT-SPECIFIC STEPS
    if (formData.collegeStatus === "student") {
      // Step 5: Academic Information
      if (profileStep === 5) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Roll Number / Admission Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="rollNumber"
                value={formData.rollNumber || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              {errors.rollNumber && (
                <p className="mt-1 text-xs text-red-500">{errors.rollNumber}</p>
              )}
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course <span className="text-red-500">*</span>
                </label>
                <select
                  name="course"
                  value={formData.course || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>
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
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>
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
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>
        );
      }

      // Step 6: Academic Achievements
      if (profileStep === 6) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Certifications
              </label>
              <div className="space-y-2">
                {(formData.certifications || []).map((cert, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={cert}
                      onChange={(e) => updateArrayItem("certifications", index, e.target.value)}
                      placeholder="Enter certification name"
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("certifications", index)}
                      className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("certifications")}
                  className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add Certification
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Workshops Attended
              </label>
              <textarea
                name="workshops"
                value={formData.workshops || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List workshops you've attended"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Projects Completed
              </label>
              <textarea
                name="projects"
                value={formData.projects || ""}
                onChange={handleInputChange}
                rows="3"
                placeholder="Describe your projects"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Research Papers
              </label>
              <textarea
                name="researchPapers"
                value={formData.researchPapers || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your research papers"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hackathons Participation & Wins
              </label>
              <textarea
                name="hackathons"
                value={formData.hackathons || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List hackathons and achievements"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>
          </div>
        );
      }

      // Step 7: Career Information
      if (profileStep === 7) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resume Upload
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  name="resume"
                  accept=".pdf,.doc,.docx"
                  onChange={handleInputChange}
                  className="hidden"
                  id="resume"
                />
                <label
                  htmlFor="resume"
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition cursor-pointer"
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  Upload Resume
                </label>
                {formData.resume && (
                  <span className="text-xs text-gray-600">{formData.resume}</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Internship Experience
              </label>
              <textarea
                name="internshipExperience"
                value={formData.internshipExperience || ""}
                onChange={handleInputChange}
                rows="3"
                placeholder="Describe your internship experiences"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Looking for
              </label>
              <div className="space-y-2">
                {["Internships", "Jobs", "Mentorship", "Networking"].map((option) => (
                  <label key={option} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="lookingFor"
                      value={option}
                      checked={(formData.lookingFor || []).includes(option)}
                      onChange={(e) => {
                        const current = formData.lookingFor || [];
                        const updated = e.target.checked
                          ? [...current, e.target.value]
                          : current.filter(v => v !== e.target.value);
                        setFormData(prev => ({ ...prev, lookingFor: updated }));
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      }

      // Step 8: Emergency Contact
      if (profileStep === 8) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Parent/Guardian Name
              </label>
              <input
                type="text"
                name="emergencyContactName"
                value={formData.emergencyContactName || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Number
              </label>
              <input
                type="tel"
                name="emergencyContactNumber"
                value={formData.emergencyContactNumber || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Relationship
              </label>
              <select
                name="emergencyContactRelationship"
                value={formData.emergencyContactRelationship || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              >
                <option value="">Select</option>
                <option value="Father">Father</option>
                <option value="Mother">Mother</option>
                <option value="Guardian">Guardian</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        );
      }
    }

    // ALUMNI-SPECIFIC STEPS
    if (formData.collegeStatus === "alumni") {
      // Step 5: Education Background
      if (profileStep === 5) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                College Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="collegeName"
                value={formData.collegeName || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              {errors.collegeName && (
                <p className="mt-1 text-xs text-red-500">{errors.collegeName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course Completed
                </label>
                <input
                  type="text"
                  name="course"
                  value={formData.course || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year of Admission
                </label>
                <select
                  name="startingYear"
                  value={formData.startingYear || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                >
                  <option value="">Select Year</option>
                  {years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Graduation Year <span className="text-red-500">*</span>
                </label>
                <select
                  name="yearOfPassout"
                  value={formData.yearOfPassout || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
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

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Achievements During College
              </label>
              <textarea
                name="collegeAchievements"
                value={formData.collegeAchievements || ""}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>
          </div>
        );
      }

      // Step 6: Professional Information
      if (profileStep === 6) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Job Status <span className="text-red-500">*</span>
              </label>
              <select
                name="currentJobStatus"
                value={formData.currentJobStatus || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              >
                <option value="">Select</option>
                <option value="Employed">Employed</option>
                <option value="Entrepreneur">Entrepreneur</option>
                <option value="Higher Studies">Higher Studies</option>
                <option value="Freelancing">Freelancing</option>
                <option value="Not Working">Not Working</option>
              </select>
            </div>

            {formData.currentJobStatus === "Employed" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Job Title / Position
                    </label>
                    <input
                      type="text"
                      name="jobTitle"
                      value={formData.jobTitle || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Industry
                    </label>
                    <input
                      type="text"
                      name="industry"
                      value={formData.industry || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      name="yearsOfExperience"
                      value={formData.yearsOfExperience || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Office Location
                    </label>
                    <input
                      type="text"
                      name="officeLocation"
                      value={formData.officeLocation || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Employment Type
                    </label>
                    <select
                      name="employmentType"
                      value={formData.employmentType || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    >
                      <option value="">Select</option>
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Intern">Intern</option>
                      <option value="Consultant">Consultant</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {formData.currentJobStatus === "Entrepreneur" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Startup/Company Name
                    </label>
                    <input
                      type="text"
                      name="startupName"
                      value={formData.startupName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      name="startupRole"
                      value={formData.startupRole || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    >
                      <option value="">Select</option>
                      <option value="Founder">Founder</option>
                      <option value="CEO">CEO</option>
                      <option value="Co-Founder">Co-Founder</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Website
                    </label>
                    <input
                      type="url"
                      name="startupWebsite"
                      value={formData.startupWebsite || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Startup Domain
                    </label>
                    <input
                      type="text"
                      name="startupDomain"
                      value={formData.startupDomain || ""}
                      onChange={handleInputChange}
                      placeholder="e.g., Tech, Healthcare"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {formData.currentJobStatus === "Higher Studies" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      University Name
                    </label>
                    <input
                      type="text"
                      name="universityName"
                      value={formData.universityName || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      name="universityCountry"
                      value={formData.universityCountry || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Course/Program
                    </label>
                    <input
                      type="text"
                      name="higherStudiesCourse"
                      value={formData.higherStudiesCourse || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Thesis/Research Area
                    </label>
                    <input
                      type="text"
                      name="thesisArea"
                      value={formData.thesisArea || ""}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        );
      }

      // Step 7: Contribution & Engagement
      if (profileStep === 7) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Available for
              </label>
              <div className="space-y-2">
                {["Mentoring Students", "Taking Webinars", "Funding/Donations", "Industrial Visits", "Referrals for Jobs"].map((option) => (
                  <label key={option} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="availableFor"
                      value={option}
                      checked={(formData.availableFor || []).includes(option)}
                      onChange={(e) => {
                        const current = formData.availableFor || [];
                        const updated = e.target.checked
                          ? [...current, e.target.value]
                          : current.filter(v => v !== e.target.value);
                        setFormData(prev => ({ ...prev, availableFor: updated }));
                      }}
                      className="rounded"
                    />
                    <span className="text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      }

      // Step 8: Additional Information
      if (profileStep === 8) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resume Upload
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  name="resume"
                  accept=".pdf,.doc,.docx"
                  onChange={handleInputChange}
                  className="hidden"
                  id="alumniResume"
                />
                <label
                  htmlFor="alumniResume"
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition cursor-pointer"
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  Upload Resume
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Professional Summary
              </label>
              <textarea
                name="professionalSummary"
                value={formData.professionalSummary || ""}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Publications
              </label>
              <textarea
                name="publications"
                value={formData.publications || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your publications"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Patents
              </label>
              <textarea
                name="patents"
                value={formData.patents || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your patents"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Awards and Recognitions
              </label>
              <textarea
                name="awards"
                value={formData.awards || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your awards and recognitions"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>
          </div>
        );
      }
    }

    // FACULTY-SPECIFIC STEPS
    if (formData.collegeStatus === "faculty") {
      // Step 5: Professional Information
      if (profileStep === 5) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                College Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="collegeName"
                value={formData.collegeName || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
              {errors.collegeName && (
                <p className="mt-1 text-xs text-red-500">{errors.collegeName}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="employeeId"
                  value={formData.employeeId || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
                {errors.employeeId && (
                  <p className="mt-1 text-xs text-red-500">{errors.employeeId}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Designation <span className="text-red-500">*</span>
                </label>
                <select
                  name="designation"
                  value={formData.designation || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                >
                  <option value="">Select</option>
                  <option value="Assistant Professor">Assistant Professor</option>
                  <option value="Associate Professor">Associate Professor</option>
                  <option value="Professor">Professor</option>
                  <option value="HOD">HOD</option>
                  <option value="Dean">Dean</option>
                  <option value="Lab Instructor">Lab Instructor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  name="yearsOfExperienceFaculty"
                  value={formData.yearsOfExperienceFaculty || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Joining Year <span className="text-red-500">*</span>
                </label>
                <select
                  name="joiningYear"
                  value={formData.joiningYear || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                >
                  <option value="">Select Year</option>
                  {years.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
                {errors.joiningYear && (
                  <p className="mt-1 text-xs text-red-500">{errors.joiningYear}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Retirement
                </label>
                <input
                  type="date"
                  name="dateOfRetirement"
                  value={formData.dateOfRetirement || ""}
                  onChange={handleInputChange}
                  disabled={formData.currentlyWorking}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <div className="mt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="currentlyWorking"
                      checked={formData.currentlyWorking || false}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        setFormData((prev) => ({
                          ...prev,
                          currentlyWorking: isChecked,
                          ...(isChecked ? { dateOfRetirement: "" } : {})
                        }));
                      }}
                      className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                    />
                    <span className="text-sm text-gray-700">Currently working now</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Highest Qualification <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="highestQualification"
                  value={formData.highestQualification || ""}
                  onChange={handleInputChange}
                  placeholder="e.g., Ph.D., M.Tech"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
                {errors.highestQualification && (
                  <p className="mt-1 text-xs text-red-500">{errors.highestQualification}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Specialization <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="specialization"
                  value={formData.specialization || ""}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                />
                {errors.specialization && (
                  <p className="mt-1 text-xs text-red-500">{errors.specialization}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Office Room Number
              </label>
              <input
                type="text"
                name="officeRoomNumber"
                value={formData.officeRoomNumber || ""}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>
        );
      }

      // Step 6: Academic & Research
      if (profileStep === 6) {
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subjects Taught
              </label>
              <div className="space-y-2">
                {(formData.subjectsTaught || []).map((subject, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => updateArrayItem("subjectsTaught", index, e.target.value)}
                      placeholder="Enter subject name"
                      className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem("subjectsTaught", index)}
                      className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem("subjectsTaught")}
                  className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add Subject
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Areas of Expertise
              </label>
              <textarea
                name="areasOfExpertise"
                value={formData.areasOfExpertise || ""}
                onChange={handleInputChange}
                rows="2"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Research Publications
              </label>
              <textarea
                name="researchPublications"
                value={formData.researchPublications || ""}
                onChange={handleInputChange}
                rows="3"
                placeholder="List your research publications"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Books Authored
              </label>
              <textarea
                name="booksAuthored"
                value={formData.booksAuthored || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List books you've authored"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Patents
              </label>
              <textarea
                name="patents"
                value={formData.patents || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your patents"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Projects Guided
              </label>
              <textarea
                name="projectsGuided"
                value={formData.projectsGuided || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List projects you've guided"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Funded Projects
              </label>
              <textarea
                name="fundedProjects"
                value={formData.fundedProjects || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List funded projects"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Research Interests
              </label>
              <textarea
                name="researchInterests"
                value={formData.researchInterests || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="List your research interests"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Professional Memberships
              </label>
              <textarea
                name="professionalMemberships"
                value={formData.professionalMemberships || ""}
                onChange={handleInputChange}
                rows="2"
                placeholder="e.g., IEEE, ACM"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition resize-none text-sm"
              />
            </div>
          </div>
        );
      }
    }

    return null;
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={profileStep}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <div className="mb-4 pb-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">
            {getStepTitle(profileStep, formData.collegeStatus)}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Step {profileStep} of {totalSteps}
          </p>
        </div>
        {renderStepContent()}
      </motion.div>
    </AnimatePresence>
  );
};

export default ComprehensiveProfileForm;