import { motion } from "framer-motion";
import { FileText, ExternalLink, Download } from "lucide-react";

const RESUME_URL = "https://drive.google.com/file/d/18peXEsBaQ-Tmws0gpLKlfK5wfb1kjaiT/view?usp=sharing";

const ResumeTab = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen pt-28 pb-16 px-6 flex flex-col items-center justify-center"
    >
      <div className="w-full max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="glass-card p-8 sm:p-12 text-center"
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="w-24 h-24 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center glow"
          >
            <FileText className="w-12 h-12 text-primary" />
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl sm:text-4xl font-bold mb-4 gradient-text"
          >
            My Resume
          </motion.h2>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-muted-foreground mb-8 text-lg max-w-lg mx-auto"
          >
            View my complete professional resume with detailed information about my education, skills, projects, and achievements.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <motion.a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="magnetic-btn flex items-center justify-center gap-2 text-primary-foreground"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ExternalLink className="w-5 h-5" />
              View Resume
            </motion.a>

            <motion.a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card px-6 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold glow-hover transition-all duration-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Download className="w-5 h-5" />
              Download PDF
            </motion.a>
          </motion.div>

          {/* Preview Frame */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="mt-12 aspect-[8.5/11] max-h-[500px] w-full glass-card overflow-hidden"
          >
            <iframe
              src={`https://drive.google.com/file/d/18peXEsBaQ-Tmws0gpLKlfK5wfb1kjaiT/preview`}
              className="w-full h-full"
              allow="autoplay"
              title="Resume Preview"
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ResumeTab;
