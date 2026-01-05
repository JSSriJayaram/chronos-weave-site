import { motion } from "framer-motion";
import { Home, FileText, MessageCircle, Download } from "lucide-react";

export type TabType = "home" | "resume" | "chat" | "download";

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

const tabs = [
  { id: "home" as TabType, label: "About", icon: Home },
  { id: "resume" as TabType, label: "Resume", icon: FileText },
  { id: "chat" as TabType, label: "Ask Me", icon: MessageCircle },
  { id: "download" as TabType, label: "Download", icon: Download },
];

const Navigation = ({ activeTab, setActiveTab }: NavigationProps) => {
  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card px-2 py-2 flex gap-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors duration-300 ${
                isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 tab-indicator rounded-lg"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="text-sm font-medium relative z-10 hidden sm:inline">
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </nav>
  );
};

export default Navigation;
