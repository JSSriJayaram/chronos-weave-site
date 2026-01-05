import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User, Download } from "lucide-react";
import ProjectsSection from "./ProjectsSection";
import AchievementsSection from "./AchievementsSection";
import InterestsSection from "./InterestsSection";

type ContentType = "projects" | "achievements" | "interests" | "download" | null;

const options = [
  { id: "projects" as ContentType, label: "Projects", icon: "💼" },
  { id: "achievements" as ContentType, label: "Achievements & Recognition", icon: "🏆" },
  { id: "interests" as ContentType, label: "Interests", icon: "💡" },
  { id: "download" as ContentType, label: "Download Resume", icon: "📄" },
];

const RESUME_URL = "https://drive.google.com/file/d/18peXEsBaQ-Tmws0gpLKlfK5wfb1kjaiT/view?usp=sharing";

interface Message {
  id: number;
  type: "bot" | "user";
  content: string;
  showOptions?: boolean;
  showContent?: ContentType;
}

const TypingIndicator = () => (
  <div className="flex items-center gap-2 px-4 py-3">
    <div className="flex gap-1">
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </div>
  </div>
);

const ChatTab = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: "bot",
      content: "Hi there! 👋 I'm here to help you learn more about me. What would you like to know?",
      showOptions: true,
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [selectedContent, setSelectedContent] = useState<ContentType>(null);

  const handleOptionClick = (option: typeof options[0]) => {
    if (option.id === "download") {
      window.open(RESUME_URL, "_blank");
      return;
    }

    const userMessage: Message = {
      id: messages.length + 1,
      type: "user",
      content: option.label,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const botResponse: Message = {
        id: messages.length + 2,
        type: "bot",
        content: `Here's information about my ${option.label.toLowerCase()}:`,
        showContent: option.id,
      };
      setMessages((prev) => [...prev, botResponse]);
      setSelectedContent(option.id);
    }, 1200);
  };

  const handleBack = () => {
    setSelectedContent(null);
    setMessages([
      {
        id: 1,
        type: "bot",
        content: "What else would you like to know about me?",
        showOptions: true,
      },
    ]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen pt-28 pb-16 px-6 flex flex-col items-center"
    >
      <div className="w-full max-w-3xl mx-auto">
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl sm:text-3xl font-bold text-center mb-8 gradient-text"
        >
          Ask About Me
        </motion.h2>

        <div className="glass-card p-4 sm:p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className={`flex gap-3 mb-4 ${
                  message.type === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.type === "bot"
                      ? "bg-primary/10"
                      : "bg-primary"
                  }`}
                >
                  {message.type === "bot" ? (
                    <Bot className="w-5 h-5 text-primary" />
                  ) : (
                    <User className="w-5 h-5 text-primary-foreground" />
                  )}
                </div>

                <div
                  className={`flex-1 ${
                    message.type === "user" ? "flex justify-end" : ""
                  }`}
                >
                  <div
                    className={`chat-bubble inline-block max-w-[80%] ${
                      message.type === "user" ? "chat-bubble-user" : ""
                    }`}
                  >
                    <p>{message.content}</p>
                  </div>

                  {/* Options */}
                  {message.showOptions && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="flex flex-wrap gap-2 mt-4"
                    >
                      {options.map((option, index) => (
                        <motion.button
                          key={option.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.4 + index * 0.1 }}
                          onClick={() => handleOptionClick(option)}
                          className="glass-card px-4 py-2 rounded-xl text-sm font-medium glow-hover transition-all duration-300 flex items-center gap-2"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <span>{option.icon}</span>
                          {option.label}
                          {option.id === "download" && (
                            <Download className="w-4 h-4" />
                          )}
                        </motion.button>
                      ))}
                    </motion.div>
                  )}

                  {/* Content Sections */}
                  {message.showContent && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="mt-6"
                    >
                      <AnimatePresence mode="wait">
                        {message.showContent === "projects" && (
                          <ProjectsSection key="projects" />
                        )}
                        {message.showContent === "achievements" && (
                          <AchievementsSection key="achievements" />
                        )}
                        {message.showContent === "interests" && (
                          <InterestsSection key="interests" />
                        )}
                      </AnimatePresence>

                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        onClick={handleBack}
                        className="mt-6 glass-card px-4 py-2 rounded-xl text-sm font-medium glow-hover"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        ← Ask something else
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="chat-bubble">
                <TypingIndicator />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ChatTab;
