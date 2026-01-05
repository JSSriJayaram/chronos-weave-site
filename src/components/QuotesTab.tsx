import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { useState, useEffect } from "react";

const quotes = [
    {
        text: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
    },
    {
        text: "Success is not final, failure is not fatal: It is the courage to continue that counts.",
        author: "Winston Churchill",
    },
    {
        text: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt",
    },
    {
        text: "It does not matter how slowly you go as long as you do not stop.",
        author: "Confucius",
    },
    {
        text: "Code is like humor. When you have to explain it, it’s bad.",
        author: "Cory House",
    },
    {
        text: "First, solve the problem. Then, write the code.",
        author: "John Johnson",
    },
    {
        text: "Simplicity is the soul of efficiency.",
        author: "Austin Freeman",
    },
    {
        text: "Make it work, make it right, make it fast.",
        author: "Kent Beck",
    },
];

const QuotesTab = () => {
    const [currentQuote, setCurrentQuote] = useState(0);

    useEffect(() => {
        // Change quote every 24 hours (simulated with random on mount for now, or just random)
        // For "daily" motivation, usually we pick one based on the date.
        // Let's pick one based on the day of the year.
        const dayOfYear = Math.floor(
            (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
            1000 /
            60 /
            60 /
            24
        );
        setCurrentQuote(dayOfYear % quotes.length);
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="min-h-screen pt-28 pb-20 px-6 flex flex-col items-center justify-center"
        >
            <div className="max-w-3xl w-full">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="glass-card p-8 md:p-12 relative overflow-hidden text-center"
                >
                    <div className="absolute top-4 left-4 opacity-10">
                        <Quote size={80} />
                    </div>

                    <motion.div
                        key={currentQuote}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="relative z-10"
                    >
                        <h2 className="text-2xl md:text-4xl font-bold mb-6 leading-tight">
                            "{quotes[currentQuote].text}"
                        </h2>
                        <p className="text-lg md:text-xl text-primary font-medium">
                            — {quotes[currentQuote].author}
                        </p>
                    </motion.div>

                    <div className="absolute bottom-4 right-4 opacity-10 rotate-180">
                        <Quote size={80} />
                    </div>
                </motion.div>

                <div className="mt-8 text-center">
                    <p className="text-muted-foreground text-sm">Refresh for a new perspective, or come back tomorrow!</p>
                    <button
                        onClick={() => setCurrentQuote(prev => (prev + 1) % quotes.length)}
                        className="mt-4 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-full text-sm transition-colors"
                    >
                        New Quote
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default QuotesTab;
