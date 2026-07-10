import React from "react";
import Header from "../components/layout/Header";
import { Users, Radio, Globe, Shield } from "lucide-react";

function About() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <div className="flex-grow">
                <div className="max-w-4xl mx-auto px-4 py-12">
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-teal-500 to-emerald-500 px-8 py-10 text-center">
                            <h1 className="text-3xl font-bold text-white mb-2">About AlumniConnect</h1>
                            <p className="text-teal-50 text-lg">Reconnect, Rediscover, and Reimagine your network.</p>
                        </div>

                        <div className="p-8 space-y-8">
                            <section>
                                <h2 className="text-2xl font-semibold text-gray-800 mb-4">Our Mission</h2>
                                <p className="text-gray-600 leading-relaxed">
                                    AlumniConnect is dedicated to bridging the gap between past and present. We believe that graduation isn't displayed as an end, but a new beginning of a lifelong relationship with your alma mater. Our mission is to create a vibrant, engaging, and supportive community where alumni can thrive, network, and give back.
                                </p>
                            </section>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="p-6 bg-teal-50 rounded-xl border border-teal-100">
                                    <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                                        <Users size={24} className="text-teal-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Networking</h3>
                                    <p className="text-gray-600 text-sm">
                                        Connect with fellow alumni, industry leaders, and potential mentors to expand your professional horizons.
                                    </p>
                                </div>

                                <div className="p-6 bg-emerald-50 rounded-xl border border-emerald-100">
                                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                                        <Radio size={24} className="text-emerald-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Stay Updated</h3>
                                    <p className="text-gray-600 text-sm">
                                        Keep up with the latest news, events, and success stories from your college and fellow graduates.
                                    </p>
                                </div>

                                <div className="p-6 bg-blue-50 rounded-xl border border-blue-100">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                                        <Globe size={24} className="text-blue-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Global Community</h3>
                                    <p className="text-gray-600 text-sm">
                                        Join a diverse network of alumni spread across the globe, fostering cross-cultural connections.
                                    </p>
                                </div>

                                <div className="p-6 bg-purple-50 rounded-xl border border-purple-100">
                                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                                        <Shield size={24} className="text-purple-600" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Secure Platform</h3>
                                    <p className="text-gray-600 text-sm">
                                        Your privacy is our priority. Connect and share with confidence in a secure environment.
                                    </p>
                                </div>
                            </div>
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

export default About;
