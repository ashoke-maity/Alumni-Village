import React from "react";
import { ChevronLeft, Mail, FileText, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

function UserSettings() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 transition-colors mr-4"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-bold text-gray-900">Need Help</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 max-w-3xl mx-auto w-full p-4 sm:p-6 space-y-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <button
            onClick={() => navigate("/contact")}
            className="w-full flex items-center p-6 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-0"
          >
            <div className="bg-teal-50 p-3 rounded-lg text-teal-600 mr-4">
              <Mail size={24} />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Contact Support</h3>
              <p className="text-sm text-gray-500">Get in touch with our support team</p>
            </div>
          </button>

          <button
            onClick={() => navigate("/about")}
            className="w-full flex items-center p-6 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-0"
          >
            <div className="bg-blue-50 p-3 rounded-lg text-blue-600 mr-4">
              <Info size={24} />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">About Us</h3>
              <p className="text-sm text-gray-500">Learn more about our mission and story</p>
            </div>
          </button>

          <button
            onClick={() => navigate("/terms")}
            className="w-full flex items-center p-6 hover:bg-gray-50 transition-colors text-left last:border-0"
          >
            <div className="bg-purple-50 p-3 rounded-lg text-purple-600 mr-4">
              <FileText size={24} />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">Terms of Service</h3>
              <p className="text-sm text-gray-500">Read our terms and conditions</p>
            </div>
          </button>
        </div>

        <div className="text-center pt-8 text-gray-400 text-sm">
          <p>© {new Date().getFullYear()} AlumniConnect. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default UserSettings;