import React from "react";
import Header from "../components/layout/Header";

function Terms() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />
            <div className="flex-grow">
                <div className="max-w-4xl mx-auto px-4 py-12">
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="px-8 py-8 border-b border-gray-100">
                            <h1 className="text-3xl font-bold text-gray-800">Terms of Service</h1>
                            <p className="text-gray-500 mt-2">Last updated: {new Date().toLocaleDateString()}</p>
                        </div>

                        <div className="p-8 space-y-6 text-gray-700">
                            <section>
                                <h2 className="text-xl font-semibold text-gray-800 mb-3">1. Acceptance of Terms</h2>
                                <p>
                                    By accessing and using AlumniConnect, you accept and agree to be bound by the terms and provision of this agreement. In addition, when using these particular services, you shall be subject to any posted guidelines or rules applicable to such services.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-gray-800 mb-3">2. Description of Service</h2>
                                <p>
                                    AlumniConnect provides users with access to a rich collection of resources, including various communications tools, forums, shopping services, and personalized content through its network of properties. You understand and agree that the Service is provided "AS-IS" and that AlumniConnect assumes no responsibility for the timeliness, deletion, mis-delivery or failure to store any user communications or personalization settings.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-gray-800 mb-3">3. User Conduct</h2>
                                <p>
                                    You agree to use the website only for lawful purposes. You are prohibited from posting on or transmitting through the site any unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, sexually explicit, profane, hateful, racially, ethnically, or otherwise objectionable material of any kind.
                                </p>
                                <ul className="list-disc list-inside mt-2 ml-4 space-y-2">
                                    <li>Do not harass, stalk or threaten other users.</li>
                                    <li>Do not post content that infringes on copyright or intellectual property rights.</li>
                                    <li>Do not use the service for any illegal activities or promotion of illegal activities.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-gray-800 mb-3">4. Privacy Policy</h2>
                                <p>
                                    Registration data and certain other information about you are subject to our Privacy Policy. For more information, please see our full privacy policy.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-semibold text-gray-800 mb-3">5. Termination</h2>
                                <p>
                                    We reserve the right to terminate your access to the site without any advance notice.
                                </p>
                            </section>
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

export default Terms;
