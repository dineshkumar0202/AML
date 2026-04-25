import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

const STEPS = [
    "Connecting to secure databases... 🌐",
    "Scanning global sanctions lists... 🔍",
    "Running ML risk models... 🧠",
    "Analyzing transaction graph... 📊",
    "Checking geo-spatial patterns... 🗺️",
    "Cross-referencing watchlists... 📋",
    "Calculating final risk score... ⚖️",
    "Generating AI insights... ✨"
];

// Pre-computed at module level — no Math.random() during render
const PARTICLES = Array.from({ length: 6 }, () => ({
    ix: Math.random() * 100,
    iy: Math.random() * 100,
    scale: Math.random() * 0.5 + 0.5,
    ax: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
    ay: [Math.random() * 100, Math.random() * 100, Math.random() * 100],
    duration: 10 + Math.random() * 10,
    width: Math.random() * 100 + 50,
    height: Math.random() * 100 + 50,
}));

const RiskAnalysisLoader = () => {
    const [stepIndex, setStepIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setStepIndex((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
        }, 600);
        return () => clearInterval(interval);
    }, []);

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative w-full max-w-md p-8 overflow-hidden bg-white/10 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-3xl shadow-2xl"
            >
                {/* Floating Particles Background */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {PARTICLES.map((p, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full bg-white/10 blur-xl"
                            initial={{
                                x: p.ix + "%",
                                y: p.iy + "%",
                                scale: p.scale,
                            }}
                            animate={{
                                x: p.ax.map(v => v + "%"),
                                y: p.ay.map(v => v + "%"),
                            }}
                            transition={{
                                duration: p.duration,
                                repeat: Infinity,
                                ease: "linear",
                            }}
                            style={{
                                width: p.width + "px",
                                height: p.height + "px",
                            }}
                        />
                    ))}
                </div>

                <div className="relative z-10 flex flex-col items-center">
                    {/* Rotating Lightning Icon */}
                    <div className="relative mb-8">
                        <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full" />
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                            className="relative flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-gray-800/20 to-gray-500/20 border border-white/20"
                        >
                            <Zap className="w-10 h-10 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] fill-current" />
                        </motion.div>

                        {/* Orbiting ring */}
                        <motion.div
                            animate={{ rotate: -360 }}
                            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 -m-2 border border-dashed border-white/30 rounded-full"
                        />
                    </div>

                    {/* Dynamic Text */}
                    <div className="h-8 mb-6 overflow-hidden text-center">
                        <motion.p
                            key={stepIndex}
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="text-lg font-medium text-gray-800 dark:text-gray-100"
                        >
                            {STEPS[stepIndex]}
                        </motion.p>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-gray-200/20 rounded-full overflow-hidden backdrop-blur-sm">
                        <motion.div
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 5, ease: "easeInOut" }}
                            className="h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.6)]"
                        />
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default RiskAnalysisLoader;
