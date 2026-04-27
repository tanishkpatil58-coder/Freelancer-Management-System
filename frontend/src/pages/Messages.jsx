import { useState } from 'react';
import { Search, Send, User, Building2, MessageSquare } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const Messages = () => {
    const { user } = useAuthStore();
    const [activeContactId, setActiveContactId] = useState(null);
    
    // Role-aware contacts
    const getInitialContacts = () => {
        if (user?.role === 'FREELANCER') {
            return [
                { id: 1, name: 'System Admin', role: 'ADMIN', snippet: 'No messages yet' },
                { id: 6, name: 'TechStart Inc', role: 'CLIENT', snippet: 'No messages yet' },
                { id: 7, name: 'Global Media', role: 'CLIENT', snippet: 'No messages yet' },
            ];
        }
        if (user?.role === 'CLIENT') {
            return [
                { id: 1, name: 'System Admin', role: 'ADMIN', snippet: 'No messages yet' },
                { id: 2, name: 'Alice Chen', role: 'FREELANCER', snippet: 'No messages yet' },
                { id: 3, name: 'Ravi Kumar', role: 'FREELANCER', snippet: 'No messages yet' },
                { id: 4, name: 'Carol Wu', role: 'FREELANCER', snippet: 'No messages yet' },
                { id: 5, name: 'Akash Singh', role: 'FREELANCER', snippet: 'No messages yet' },
                { id: 8, name: 'Atul Sharma', role: 'FREELANCER', snippet: 'No messages yet' },
                { id: 9, name: 'q', role: 'FREELANCER', snippet: 'No messages yet' },
            ];
        }
        // ADMIN
        return [
            { id: 1, name: 'Alice Chen', role: 'FREELANCER', snippet: 'Going great! I will log my hours shortly.' },
            { id: 2, name: 'Ravi Kumar', role: 'FREELANCER', snippet: 'No messages yet' },
            { id: 3, name: 'Carol Wu', role: 'FREELANCER', snippet: 'Hi' },
            { id: 4, name: 'Akash Singh', role: 'FREELANCER', snippet: 'Hello Admin' },
            { id: 5, name: 'Atul Sharma', role: 'FREELANCER', snippet: 'No messages yet' },
            { id: 6, name: 'TechStart Inc', role: 'CLIENT', snippet: 'No messages yet' },
            { id: 7, name: 'Global Media', role: 'CLIENT', snippet: 'No messages yet' },
        ];
    };

    const [contacts, setContacts] = useState(getInitialContacts());
    const [newMessage, setNewMessage] = useState('');

    const [messages, setMessages] = useState({
        1: [
            { id: 1, text: 'Hi Alice, how is the homepage coming along?', time: '02:30 PM', isMine: true },
            { id: 2, text: 'Going great! I will log my hours shortly.', time: '02:45 PM', isMine: false },
        ]
    });

    const activeContact = contacts.find(c => c.id === activeContactId);
    const activeMessages = messages[activeContactId] || [];

    const handleSend = () => {
        if (!newMessage.trim()) return;
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const newMsg = {
            id: Date.now(),
            text: newMessage,
            time: timeString,
            isMine: true
        };

        setMessages(prev => ({
            ...prev,
            [activeContactId]: [...(prev[activeContactId] || []), newMsg]
        }));
        
        // Update snippet
        setContacts(prev => prev.map(c => 
            c.id === activeContactId ? { ...c, snippet: newMessage } : c
        ));

        setNewMessage('');
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="h-[calc(100vh-8rem)] max-w-7xl mx-auto flex gap-6">
            
            {/* Left Column: Contact List */}
            <div className="w-80 flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden flex-shrink-0">
                <div className="p-4 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-900 mb-4">Messages</h2>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Search people..." 
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {contacts.map((contact) => {
                        const isActive = contact.id === activeContactId;
                        return (
                            <button 
                                key={contact.id}
                                onClick={() => setActiveContactId(contact.id)}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                                    isActive 
                                        ? 'bg-blue-50 border border-blue-100' 
                                        : 'hover:bg-slate-50 border border-transparent'
                                }`}
                            >
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                    isActive ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                                }`}>
                                    {contact.role === 'CLIENT' ? <Building2 className="w-5 h-5" /> : <User className="w-5 h-5" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <h3 className={`font-bold truncate text-sm ${isActive ? 'text-blue-900' : 'text-slate-900'}`}>
                                            {contact.name}
                                        </h3>
                                        <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                                            {contact.role}
                                        </span>
                                    </div>
                                    <p className={`text-xs truncate ${isActive ? 'text-blue-600' : 'text-slate-500'}`}>
                                        {contact.snippet}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right Column: Chat Window */}
            <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                {activeContact ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-slate-100 flex items-center gap-4 bg-white">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                                {activeContact.name.charAt(0)}
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">{activeContact.name}</h2>
                                <p className="text-xs text-slate-500">{activeContact.role === 'CLIENT' ? 'Client Account' : 'Freelancer'}</p>
                            </div>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                            {activeMessages.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                                    No messages yet. Send a message to start the conversation!
                                </div>
                            ) : (
                                activeMessages.map(msg => (
                                    <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[70%] px-5 py-3 shadow-sm ${
                                            msg.isMine 
                                                ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm' 
                                                : 'bg-white border border-slate-200 text-slate-700 rounded-2xl rounded-tl-sm'
                                        }`}>
                                            <p className="text-sm leading-relaxed">{msg.text}</p>
                                            <p className={`text-[10px] mt-1 text-right ${msg.isMine ? 'text-blue-200' : 'text-slate-400'}`}>
                                                {msg.time}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-slate-100 bg-white">
                            <div className="flex items-center gap-3">
                                <input 
                                    type="text" 
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Type a message..." 
                                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all"
                                />
                                <button onClick={handleSend} className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors shadow-sm shadow-blue-600/20">
                                    <Send className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4">
                            <MessageSquare className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-1">Messages</h3>
                        <p className="text-slate-500">Select a contact to start messaging securely.</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default Messages;
