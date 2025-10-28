import { useState, useEffect } from 'react';
import Vapi from '@vapi-ai/web';

export default function VapiVoiceButton({ isDarkMode = true }) {
    const [vapi, setVapi] = useState(null);
    const [isActive, setIsActive] = useState(false);
    const [status, setStatus] = useState('idle'); // idle, connecting, active, error
    const publicKey = import.meta.env.VITE_VAPI_PUBLIC_KEY;
    const assistantId = import.meta.env.VITE_VAPI_ASSISTANT_ID;

    useEffect(() => {
        // Initialize Vapi client
        const vapiInstance = new Vapi(publicKey);
        setVapi(vapiInstance);

        // Set up event listeners
        vapiInstance.on('call-start', () => {
            setIsActive(true);
            setStatus('active');
        });

        vapiInstance.on('call-end', () => {
            setIsActive(false);
            setStatus('idle');
        });

        vapiInstance.on('error', (error) => {
            console.error('Vapi error:', error);
            setStatus('error');
            setIsActive(false);
        });

        return () => {
            vapiInstance.stop();
        };
    }, [publicKey]);

    const handleStart = async () => {
        if (!vapi) return;

        try {
            setStatus('connecting');
            await vapi.start(assistantId);
        } catch (error) {
            console.error('Failed to start call:', error);
            setStatus('error');
            setIsActive(false);
        }
    };

    const handleStop = () => {
        if (vapi) {
            vapi.stop();
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'connecting':
                return 'Connecting...';
            case 'active':
                return 'Active Call';
            case 'error':
                return 'Error - Try Again';
            default:
                return 'Talk with AI Ian';
        }
    };

    return (
        <button
            onClick={isActive ? handleStop : handleStart}
            disabled={status === 'connecting'}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 text-white text-sm font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 min-w-[180px] ${
                isActive
                    ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600'
            } ${status === 'connecting' ? 'opacity-75 cursor-wait' : ''}`}
        >
            {isActive ? (
                <svg
                    className="w-4 h-4 animate-pulse"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                >
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
            ) : (
                <svg
                    className={`w-4 h-4 ${status === 'connecting' ? 'animate-spin' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                    />
                </svg>
            )}
            {getStatusText()}
        </button>
    );
}
