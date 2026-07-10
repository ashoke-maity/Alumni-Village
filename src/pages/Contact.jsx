import React, { useState } from "react";
import Header from "../components/layout/Header";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { toast } from "react-toastify";

function Contact() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            toast.success("Message sent successfully! We'll get back to you soon.");
            setFormData({ name: "", email: "", subject: "", message: "" });
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <div className="flex-grow">
                <div className="max-w-6xl mx-auto px-4 py-12">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Get in Touch</h1>
                        <p className="text-gray-600">We'd love to hear from you. Our team is always here to help.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Contact Info Cards */}
                        <div className="space-y-6">
                            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex items-start space-x-4">
                                <div className="bg-teal-100 p-3 rounded-lg text-teal-600">
                                    <Mail size={24} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-1">Email Us</h3>
                                    <p className="text-sm text-gray-500 mb-2">For general inquiries and support</p>
                                    <a href="mailto:support@alumniconnect.info" className="text-teal-600 hover:text-teal-700 font-medium">
                                        support@alumniconnect.info
                                    </a>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex items-start space-x-4">
                                <div className="bg-emerald-100 p-3 rounded-lg text-emerald-600">
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-1">Call Us</h3>
                                    <p className="text-sm text-gray-500 mb-2">Mon-Fri from 9am to 6pm</p>
                                    <a href="tel:+911234567890" className="text-teal-600 hover:text-teal-700 font-medium">
                                        +91 98765 43210
                                    </a>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 flex items-start space-x-4">
                                <div className="bg-blue-100 p-3 rounded-lg text-blue-600">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-800 mb-1">Visit Us</h3>
                                    <p className="text-sm text-gray-500">
                                        123 Alumni Avenue,<br />
                                        Knowledge City, KC 560001
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="md:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 p-8">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Send us a Message</h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        required
                                        value={formData.subject}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                                        placeholder="How can we help?"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                                    <textarea
                                        name="message"
                                        required
                                        rows="5"
                                        value={formData.message}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all resize-none"
                                        placeholder="Write your message here..."
                                    ></textarea>
                                </div>

                                <div className="flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className={`bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-600 hover:to-emerald-500 text-white px-8 py-3 rounded-lg font-medium shadow-md hover:shadow-lg transition-all flex items-center ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                                    >
                                        {loading ? "Sending..." : (
                                            <>
                                                Send Message <Send size={18} className="ml-2" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <footer className="bg-white border-t py-6 text-center text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} AlumniConnect. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Contact;
