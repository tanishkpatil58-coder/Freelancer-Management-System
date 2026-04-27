import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { User, Bell, Shield, Accessibility, Lock, Building2 } from 'lucide-react';

const Settings = () => {
    const { user } = useAuthStore();
    const [activeTab, setActiveTab] = useState('general');

    // General tab state
    const [name, setName] = useState(user?.name || '');
    const [email] = useState(user?.email || '');
    const [role] = useState(user?.role || 'FREELANCER');
    const [professionalRole, setProfessionalRole] = useState('');
    const [skills, setSkills] = useState('');
    const [bio, setBio] = useState('');

    // Notifications tab state
    const [inAppAlerts, setInAppAlerts] = useState(true);
    const [emailDigests, setEmailDigests] = useState(true);
    const [paymentUpdates, setPaymentUpdates] = useState(true);

    // Accessibility tab state
    const [highContrast, setHighContrast] = useState(false);
    const [largerText, setLargerText] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    const tabs = [
        { id: 'general', name: 'General', icon: User },
        { id: 'notifications', name: 'Notifications', icon: Bell },
        { id: 'security', name: 'Security', icon: Shield },
        { id: 'accessibility', name: 'Accessibility', icon: Accessibility },
    ];

    const Toggle = ({ enabled, onChange }) => (
        <button
            onClick={() => onChange(!enabled)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-slate-200'}`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    );

    return (
        <div className="max-w-5xl mx-auto flex gap-8">
            {/* Left Sidebar */}
            <div className="w-56 flex-shrink-0">
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                    <h2 className="text-lg font-bold text-slate-900">Settings</h2>
                    <p className="text-sm text-blue-600 mb-6">Manage preferences</p>

                    <nav className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                                        isActive
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {tab.name}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* Right Content */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-100 p-8">

                {/* General Tab */}
                {activeTab === 'general' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">Profile Information</h2>
                            <p className="text-sm text-slate-500 mt-1">Manage your public identity on Freelanco.</p>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Display Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    readOnly
                                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        value={role.charAt(0) + role.slice(1).toLowerCase()}
                                        readOnly
                                        className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed pr-10"
                                    />
                                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>

                        {/* Profile Details — only for Freelancers */}
                        {role === 'FREELANCER' && (
                            <div className="space-y-5 pt-6 border-t border-slate-100">
                                <div className="flex items-center gap-2">
                                    <Building2 className="w-4 h-4 text-slate-500" />
                                    <h3 className="font-bold text-slate-900">Profile Details</h3>
                                    <span className="text-xs text-blue-600 font-medium ml-2">Required for Auto-Match</span>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Professional Role</label>
                                    <input
                                        type="text"
                                        value={professionalRole}
                                        onChange={(e) => setProfessionalRole(e.target.value)}
                                        placeholder="e.g. UI Designer"
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Skills (Comma separated)</label>
                                    <input
                                        type="text"
                                        value={skills}
                                        onChange={(e) => setSkills(e.target.value)}
                                        placeholder="React, Node, Figma"
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Bio</label>
                                    <textarea
                                        rows="3"
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        placeholder="Tell us about your experience..."
                                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700 resize-none"
                                    ></textarea>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Notifications Tab */}
                {activeTab === 'notifications' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">Notification Preferences</h2>
                            <p className="text-sm text-slate-500 mt-1">Control when and how we contact you.</p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between py-4 border-b border-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-900">In-App Alerts</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Receive pop-up toasts while using the application.</p>
                                </div>
                                <Toggle enabled={inAppAlerts} onChange={setInAppAlerts} />
                            </div>
                            <div className="flex items-center justify-between py-4 border-b border-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-900">Email Digests</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Receive daily summaries of activity.</p>
                                </div>
                                <Toggle enabled={emailDigests} onChange={setEmailDigests} />
                            </div>
                            <div className="flex items-center justify-between py-4">
                                <div>
                                    <h3 className="font-bold text-slate-900">Payment Updates</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Get notified immediately when payment status changes.</p>
                                </div>
                                <Toggle enabled={paymentUpdates} onChange={setPaymentUpdates} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">Security & Login</h2>
                            <p className="text-sm text-slate-500 mt-1">Protect your account and data.</p>
                        </div>

                        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
                            <div className="flex items-start gap-3">
                                <Shield className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <h3 className="font-bold text-orange-900">Last Login: Just Now</h3>
                                    <p className="text-sm text-orange-700 mt-0.5">Logged in via Web Browser (Chrome on MacOS). If this wasn't you, change your password immediately.</p>
                                </div>
                            </div>
                        </div>

                        <button className="px-5 py-2.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg font-medium transition-colors text-sm">
                            Change Password
                        </button>
                    </div>
                )}

                {/* Accessibility Tab */}
                {activeTab === 'accessibility' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">Accessibility Options</h2>
                            <p className="text-sm text-slate-500 mt-1">Adjust the interface to meet your needs.</p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between py-4 border-b border-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-900">High Contrast Mode</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Increase contrast for better readability.</p>
                                </div>
                                <Toggle enabled={highContrast} onChange={setHighContrast} />
                            </div>
                            <div className="flex items-center justify-between py-4 border-b border-slate-50">
                                <div>
                                    <h3 className="font-bold text-slate-900">Larger Text</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Increase font size across the dashboard.</p>
                                </div>
                                <Toggle enabled={largerText} onChange={setLargerText} />
                            </div>
                            <div className="flex items-center justify-between py-4">
                                <div>
                                    <h3 className="font-bold text-slate-900">Reduced Motion</h3>
                                    <p className="text-sm text-slate-500 mt-0.5">Minimize animations and transitions.</p>
                                </div>
                                <Toggle enabled={reducedMotion} onChange={setReducedMotion} />
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Settings;
