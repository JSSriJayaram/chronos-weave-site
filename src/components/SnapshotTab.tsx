import { motion } from "framer-motion";
import { Sparkles, Code, Trophy, Zap } from "lucide-react";
import AchievementsSection from "./AchievementsSection";

const SnapshotTab = () => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen pt-28 pb-20 px-6 flex flex-col items-center"
    >
      <div className="w-full max-w-4xl mx-auto">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="relative mx-auto mb-8"
        >
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center glow mx-auto">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
          
          {/* Pulsing rings */}
          <motion.div
            className="absolute inset-0 left-1/2 -translate-x-1/2 w-24 h-24 rounded-3xl border-2 border-primary/30"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>

        {/* Title */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-bold mb-4 gradient-text text-center"
        >
          Crisp of Me
        </motion.h2>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-muted-foreground mb-10 text-lg text-center max-w-2xl mx-auto"
        >
          A quick snapshot of my journey, achievements, and what drives me forward.
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-3 gap-4 mb-12"
        >
          {[
            { label: "Projects", value: "4+", icon: Code },
            { label: "Problems Solved", value: "250+", icon: Zap },
            { label: "Tech Skills", value: "10+", icon: Trophy },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="glass-card p-6 text-center"
                whileHover={{ scale: 1.02 }}
              >
                <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <AchievementsSection />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SnapshotTab;
