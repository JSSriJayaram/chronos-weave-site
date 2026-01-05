import { motion } from "framer-motion";
import { Code, Trophy, Dribbble, Theater } from "lucide-react";

const achievements = [
  {
    title: "Competitive Programming",
    description: "Solved 250+ problems across platforms",
    icon: Code,
    details: [
      "Codeforces: 1100+ rating, 90+ problems",
      "LeetCode: 150+ problems",
    ],
  },
  {
    title: "Platform Ratings",
    description: "Active competitive programmer",
    icon: Trophy,
    details: [
      "Codeforces: 1100+ rating",
      "Consistent problem-solving track record",
    ],
  },
  {
    title: "Sports Achievement",
    description: "College handball team goalkeeper",
    icon: Dribbble,
    details: [
      "Represented college handball team",
      "Position: Goalkeeper",
    ],
  },
  {
    title: "Cultural Achievement",
    description: "Tamil skit competition finalist",
    icon: Theater,
    details: [
      "Qualified for finals of Gokulashtami",
      "Tamil skit competition",
    ],
  },
];

const AchievementsSection = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-2xl font-bold mb-6 gradient-text"
      >
        Achievements & Recognition
      </motion.h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {achievements.map((achievement, index) => {
          const Icon = achievement.icon;
          return (
            <motion.div
              key={achievement.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.4 }}
              className="achievement-card"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">{achievement.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    {achievement.description}
                  </p>
                  <ul className="space-y-1">
                    {achievement.details.map((detail, i) => (
                      <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                        <span className="w-1 h-1 rounded-full bg-primary" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default AchievementsSection;
