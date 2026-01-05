import { motion } from "framer-motion";

const interests = [
  "Machine Learning",
  "Deep Learning & Neural Networks",
  "Competitive Programming",
  "Algorithms",
  "Networking",
  "Operating Systems",
  "Embedded Systems",
  "Backend Development",
  "Data Structures",
  "Frontend Development",
  "Database Management Systems",
];

const InterestsSection = () => {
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
        Technical Interests
      </motion.h3>

      <div className="flex flex-wrap gap-3 justify-center">
        {interests.map((interest, index) => (
          <motion.span
            key={interest}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
            }}
            transition={{ 
              delay: 0.05 * index, 
              duration: 0.4,
              type: "spring",
              stiffness: 200,
            }}
            whileHover={{ scale: 1.05, y: -2 }}
            className="interest-pill animate-float"
            style={{ animationDelay: `${index * 0.2}s` }}
          >
            {interest}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
};

export default InterestsSection;
