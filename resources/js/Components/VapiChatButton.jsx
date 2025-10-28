import { useState, useEffect, useRef } from 'react';
import Vapi from '@vapi-ai/web';

export default function VapiChatButton({ isDarkMode = true }) {
    const [isOpen, setIsOpen] = useState(false);
    const [vapi, setVapi] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);
    const messagesEndRef = useRef(null);

    const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
    const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

    useEffect(() => {
        if (isOpen && !vapi) {
            const vapiInstance = new Vapi(publicKey);
            setVapi(vapiInstance);

            // Set up event listeners
            vapiInstance.on('call-start', () => {
                setIsConnected(true);
                setIsConnecting(false);
                setMessages([{ role: 'assistant', content: 'Hi! How can I help you learn about Ian?' }]);
            });

            vapiInstance.on('call-end', () => {
                setIsConnected(false);
            });

            vapiInstance.on('message', (message) => {
                if (message.type === 'transcript' && message.transcript) {
                    setMessages(prev => [...prev, {
                        role: message.role,
                        content: message.transcript
                    }]);
                }
            });

            vapiInstance.on('error', (error) => {
                console.error('Vapi error:', error);
                setIsConnecting(false);
            });

            // Start the call
            setIsConnecting(true);
            vapiInstance.start(assistantId);
        }

        return () => {
            if (vapi) {
                vapi.stop();
            }
        };
    }, [isOpen, publicKey, assistantId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!inputValue.trim() || !vapi || !isConnected) return;

        // Add user message
        setMessages(prev => [...prev, { role: 'user', content: inputValue }]);

        // Send to Vapi
        vapi.send({
            type: 'add-message',
            message: {
                role: 'user',
                content: inputValue
            }
        });

        setInputValue('');
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleClose = () => {
        if (vapi) {
            vapi.stop();
        }
        setIsOpen(false);
        setVapi(null);
        setMessages([]);
        setIsConnected(false);
        setIsConnecting(false);
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-sm font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 min-w-[180px]"
            >
                <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                </svg>
                Chat with AI Ian
            </button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
                    <div className={`w-full max-w-2xl h-[600px] rounded-2xl shadow-2xl flex flex-col ${
                        isDarkMode ? 'bg-gray-900' : 'bg-white'
                    }`}>
                        {/* Header */}
                        <div className={`flex items-center justify-between p-4 border-b ${
                            isDarkMode ? 'border-gray-700' : 'border-gray-200'
                        }`}>
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'} ${isConnecting ? 'animate-pulse' : ''}`}></div>
                                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                    Chat with AI Ian
                                </h3>
                            </div>
                            <button
                                onClick={handleClose}
                                className={`p-1 rounded hover:bg-gray-100 ${isDarkMode ? 'hover:bg-gray-800' : ''}`}
                            >
                                <svg className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {isConnecting && (
                                <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                    Connecting...
                                </div>
                            )}
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                        msg.role === 'user'
                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                                            : isDarkMode
                                            ? 'bg-gray-800 text-white'
                                            : 'bg-gray-100 text-gray-900'
                                    }`}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className={`p-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Type your message..."
                                    disabled={!isConnected}
                                    className={`flex-1 px-4 py-2 rounded-lg border ${
                                        isDarkMode
                                            ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400'
                                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!inputValue.trim() || !isConnected}
                                    className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all"
                                >
                                    Send
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
