import { Head } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import VapiChatButton from '../Components/VapiChatButton';
import VapiVoiceButton from '../Components/VapiVoiceButton';

export default function Welcome({ appName }) {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [isVideoExpanded, setIsVideoExpanded] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('darkMode');
            return saved !== null ? JSON.parse(saved) : true;
        }
        return true;
    });
    const containerRef = useRef(null);
    const videoRef = useRef(null);

    // Persist dark mode preference
    useEffect(() => {
        if (typeof window !== 'undefined') {
            localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
        }
    }, [isDarkMode]);

    useEffect(() => {
        const handleScroll = () => {
            if (containerRef.current) {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const progress = Math.min(scrollTop / docHeight, 1);
                setScrollProgress(progress);

                // Play video when it comes into view (between 20% and 70% scroll)
                if (videoRef.current && !isVideoExpanded) {
                    if (progress >= 0.2 && progress <= 0.7) {
                        videoRef.current.play().catch(() => {
                            // Handle autoplay restrictions
                        });
                    } else if (progress < 0.9) {
                        videoRef.current.pause();
                    }
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isVideoExpanded]);

    // Helper function for linear interpolation
    const lerp = (start, end, t) => start + (end - start) * t;

    // Calculate transforms based on scroll progress
    const heroOpacity = Math.max(1 - scrollProgress * 5, 0);

    // Video transformation logic
    let videoScale, videoBorderRadius, videoWidth, videoHeight, videoPosition, videoZIndex, isCircular, videoOpacity;

    if (isVideoExpanded) {
        // When expanded (clicked), show full screen
        videoScale = 1;
        videoBorderRadius = 16;
        videoWidth = '66.666667%'; // max-w-4xl equivalent
        videoHeight = 'auto';
        videoPosition = 'fixed';
        videoZIndex = 50;
        videoOpacity = 1;
        isCircular = false;
    } else if (scrollProgress < 0.2) {
        // Initial phase: Video hidden
        videoScale = 0.3;
        videoBorderRadius = 16;
        videoWidth = '66.666667%';
        videoHeight = 'auto';
        videoPosition = 'fixed';
        videoZIndex = 30;
        videoOpacity = 0;
        isCircular = false;
    } else if (scrollProgress < 0.4) {
        // Phase 1: Video scaling in (20-40%)
        const phase1Progress = (scrollProgress - 0.2) / 0.2;
        videoScale = lerp(0.3, 0.75, phase1Progress);
        videoBorderRadius = 16;
        videoWidth = '66.666667%';
        videoHeight = 'auto';
        videoPosition = 'fixed';
        videoZIndex = 30;
        videoOpacity = phase1Progress;
        isCircular = false;
    } else if (scrollProgress < 0.55) {
        // Phase 2: Video at full size (40-55%)
        videoScale = 0.75;
        videoBorderRadius = 16;
        videoWidth = '66.666667%';
        videoHeight = 'auto';
        videoPosition = 'fixed';
        videoZIndex = 30;
        videoOpacity = 1;
        isCircular = false;
    } else {
        // Phase 3: Video shrinking to circular profile (55-79%)
        const circularProgress = Math.min((scrollProgress - 0.55) / 0.24, 1);
        videoScale = lerp(0.75, 0.5, circularProgress);
        videoBorderRadius = lerp(16, 9999, circularProgress);

        // Responsive video width based on screen size
        if (circularProgress >= 1) {
            // Circular state - responsive sizing
            if (typeof window !== 'undefined') {
                if (window.innerWidth < 640) {
                    videoWidth = '256px';
                    videoHeight = '256px';
                } else if (window.innerWidth < 1024) {
                    videoWidth = '384px';
                    videoHeight = '384px';
                } else {
                    videoWidth = '512px';
                    videoHeight = '512px';
                }
            } else {
                videoWidth = '512px';
                videoHeight = '512px';
            }
        } else {
            // Scaling state
            videoWidth = typeof window !== 'undefined' && window.innerWidth < 640 ? '90%' : '66.666667%';
            videoHeight = 'auto';
        }

        videoPosition = 'fixed'; // Keep fixed even when circular
        videoZIndex = circularProgress < 1 ? 30 : 40;
        videoOpacity = 1;
        isCircular = circularProgress >= 1;
    }

    // Profile section visibility
    const profileContentOpacity = scrollProgress > 0.55 ? Math.min((scrollProgress - 0.55) * 3, 1) : 0;

    const handleVideoClick = () => {
        if (isCircular && videoRef.current) {
            setIsVideoExpanded(true);
            videoRef.current.currentTime = 0;
            videoRef.current.play();
        }
    };

    const handleCloseExpanded = () => {
        setIsVideoExpanded(false);
        if (videoRef.current) {
            videoRef.current.pause();
        }
    };

    return (
        <>
            <Head title="Welcome" />

            {/* Animated Grid Background */}
            <div className={`grid-background ${isDarkMode ? 'dark' : 'light'}`} />

            {/* Top Menu Bar */}
            <div className={`fixed top-3 right-4 sm:top-5 sm:right-10 z-50 flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-lg backdrop-blur-sm transition-colors ${
                isDarkMode ? 'bg-gray-900/50' : 'bg-white/50'
            }`}>
                {/* Dark Mode Toggle */}
                <button
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    className={`p-1.5 rounded transition-colors ${
                        isDarkMode
                            ? 'hover:bg-gray-800 text-gray-400 hover:text-gray-300'
                            : 'hover:bg-gray-200 text-gray-600 hover:text-gray-900'
                    }`}
                    aria-label="Toggle dark mode"
                >
                    {isDarkMode ? (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" fillRule="evenodd" clipRule="evenodd"></path>
                        </svg>
                    ) : (
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path>
                        </svg>
                    )}
                </button>

                {/* Divider */}
                <div className={`h-6 w-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-300'}`}></div>

                {/* Brought to you by Label */}
                <a
                    href="https://intersectionx.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex items-center gap-1 text-xs sm:text-sm transition-colors ${
                        isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'
                    }`}
                >
                    <span className="hidden sm:inline">Brought to you by</span>
                    <img
                        src="/storage/intersectionxlogo.webp"
                        alt="Intersection X"
                        className="h-8 sm:h-10 md:h-12 pb-1"
                        style={{ verticalAlign: 'middle' }}
                    />
                </a>
            </div>

            <div ref={containerRef} className="parallax-container" style={{ minHeight: '300vh' }}>

                {/* Section 1: Hero Text */}
                <section className="parallax-section fixed top-0 left-0 w-full z-10" style={{ opacity: heroOpacity }}>
                    <div className="text-center px-8">
                        <h1 className={`text-7xl md:text-9xl font-bold mb-6 tracking-tight transition-colors ${
                            isDarkMode ? 'text-white' : 'text-gray-900'
                        }`}>
                            Welcome to Ian's
                        </h1>
                        <h2 className={`text-5xl md:text-7xl font-bold tracking-tight transition-colors ${
                            isDarkMode ? 'text-purple-400' : 'text-purple-600'
                        }`}>
                            Interactive Resume
                        </h2>
                    </div>
                </section>

                {/* Section 3: Profile & Interaction - Behind video */}
                <section
                    className="parallax-section absolute left-0 w-full min-h-screen z-20"
                    style={{ top: '140vh' }}
                >
                    <div className="max-w-3xl mx-auto p-4 sm:p-8 w-full overflow-x-hidden">
                        <div className="text-center">
                            <div className="mb-2">
                                <svg className="w-14 h-14 mx-auto mb-4" viewBox="0 0 410 404" fill="none">
                                    <path d="M399.641 59.5246L215.643 388.545C211.844 395.338 202.084 395.378 198.228 388.618L10.5817 59.5563C6.38087 52.1896 12.6802 43.2665 21.0281 44.7586L205.223 77.6824C206.398 77.8924 207.601 77.8904 208.776 77.6763L389.119 44.8058C397.439 43.2894 403.768 52.1434 399.641 59.5246Z" fill="url(#paint0_linear)"/>
                                    <path d="M292.965 1.5744L156.801 28.2552C154.563 28.6937 152.906 30.5903 152.771 32.8664L144.395 174.33C144.198 177.662 147.258 180.248 150.51 179.498L188.42 170.749C191.967 169.931 195.172 173.055 194.443 176.622L183.18 231.775C182.422 235.487 185.907 238.661 189.532 237.56L212.947 230.446C216.577 229.344 220.065 232.527 219.297 236.242L201.398 322.875C200.278 328.294 207.486 331.249 210.492 326.603L212.5 323.5L323.454 102.072C325.312 98.3645 322.108 94.137 318.036 94.9228L279.014 102.454C275.347 103.161 272.227 99.746 273.262 96.1583L298.731 7.86689C299.767 4.27314 296.636 0.855181 292.965 1.5744Z" fill="url(#paint1_linear)"/>
                                    <defs>
                                        <linearGradient id="paint0_linear" x1="6.00017" y1="32.9999" x2="235" y2="344" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="#41D1FF"/>
                                            <stop offset="1" stopColor="#BD34FE"/>
                                        </linearGradient>
                                        <linearGradient id="paint1_linear" x1="194.651" y1="8.81818" x2="236.076" y2="292.989" gradientUnits="userSpaceOnUse">
                                            <stop stopColor="#FFEA83"/>
                                            <stop offset="0.0833333" stopColor="#FFDD35"/>
                                            <stop offset="1" stopColor="#FFA800"/>
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>

                            <div className="mx-auto mb-0 w-64 h-32 sm:w-96 sm:h-48 lg:w-[512px] lg:h-64" />

                            <div style={{ opacity: profileContentOpacity }}>
                                <p className={`text-3xl sm:text-4xl lg:text-5xl mb-4 max-w-2xl mx-auto font-medium px-4 transition-colors ${
                                    isDarkMode ? 'text-white' : 'text-gray-900'
                                }`}>
                                    Chat with Ian's AI twin to explore who he is, how he leads and what he's done.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
                                    <VapiChatButton isDarkMode={isDarkMode} />
                                    <VapiVoiceButton isDarkMode={isDarkMode} />
                                </div>

                                <div className="mb-6">
                                    <p className={`text-sm uppercase tracking-wider text-center transition-colors ${
                                        isDarkMode ? 'text-gray-400' : 'text-gray-600'
                                    }`}>
                                        Brands I've worked with & for
                                    </p>
                                </div>

                                <div className="overflow-hidden relative w-full max-w-5xl mx-auto px-4">
                                    <div className="flex animate-scroll whitespace-nowrap">
                                        <div className="flex gap-4 sm:gap-8 lg:gap-12 items-center">
                                            {['Vodafone', 'BMW', 'Allstate', 'PG&E', 'Turner Construction', 'Cruise', 'Waymo', 'Peugeot', 'Microsoft', 'Google', 'Dolby'].map((brand, index) => (
                                                <span key={index} className={`text-lg sm:text-xl lg:text-2xl font-semibold transition-all rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 border ${
                                                    isDarkMode ? 'text-white/60 hover:text-white border-gray-500 bg-black' : 'text-gray-800/60 hover:text-gray-800 border-gray-300 bg-white'
                                                }`}>
                                                    {brand}
                                                </span>
                                            ))}
                                        </div>
                                        <div className="flex gap-4 sm:gap-8 lg:gap-12 items-center ml-4 sm:ml-8 lg:ml-12">
                                            {['Vodafone', 'BMW', 'Allstate', 'PG&E', 'Turner Construction', 'Cruise', 'Waymo', 'Peugeot', 'Microsoft', 'Google', 'Dolby'].map((brand, index) => (
                                                <span key={`duplicate-${index}`} className={`text-lg sm:text-xl lg:text-2xl font-semibold transition-all rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 border ${
                                                    isDarkMode ? 'text-white/60 hover:text-white border-gray-500 bg-black' : 'text-gray-800/60 hover:text-gray-800 border-gray-300 bg-white'
                                                }`}>
                                                    {brand}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 2: Video Parallax - Overlays profile section, then becomes circular */}
                <section
                    className="parallax-section left-0 w-full"
                    style={{
                        position: videoPosition,
                        top: isCircular ? '30%' : '50%',
                        left: '50%',
                        transform: isCircular
                            ? `translate(-50%, -50%) scale(${videoScale})`
                            : `translate(-50%, -50%) scale(${videoScale})`,
                        zIndex: videoZIndex,
                        opacity: videoOpacity,
                        transition: 'all 0.1s ease-out'
                    }}
                    onClick={isCircular ? handleVideoClick : undefined}
                >
                    <div
                        className="mx-auto"
                        style={{
                            maxWidth: videoWidth,
                            width: videoWidth,
                            height: videoHeight
                        }}
                    >
                        <video
                            ref={videoRef}
                            src="/storage/sora2_ian_intro.mp4"
                            playsInline
                            loop={isCircular}
                            muted={isCircular}
                            autoPlay={isCircular}
                            className={isCircular
                                ? "w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform border-4 border-purple-500 shadow-xl"
                                : "w-full shadow-2xl"}
                            style={{ borderRadius: `${videoBorderRadius}px` }}
                        />
                    </div>
                </section>

                {/* Expanded Video Modal */}
                {isVideoExpanded && (
                    <div
                        className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 transition-colors ${
                            isDarkMode ? 'bg-black bg-opacity-90' : 'bg-white bg-opacity-90'
                        }`}
                        onClick={handleCloseExpanded}
                    >
                        <div className="w-full max-w-4xl px-4" onClick={(e) => e.stopPropagation()}>
                            <video
                                src="/storage/sora2_ian_intro.mp4"
                                playsInline
                                controls
                                className="w-full rounded-2xl shadow-2xl"
                                onEnded={handleCloseExpanded}
                            />
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
