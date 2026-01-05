import { motion } from "framer-motion";
import ProfilePhoto from "./ProfilePhoto";
import AnimatedCounter from "./AnimatedCounter";
import TextReveal from "./TextReveal";
import SocialLinks from "./SocialLinks";

const aboutText = `I am a third-year B.Tech Computer Science undergraduate with a robust foundation in C, C++, Java, and Python, complemented by hands-on experience in front-end web development using HTML, CSS, and JavaScript. My academic and project work spans domains such as IoT systems leveraging ESP32 microcontrollers and sensor integrations, alongside image analysis pipelines. I possess a comprehensive understanding of core computer science principles, including Data Structures and Algorithms, Operating Systems, and Database Management Systems. I am a self-driven and disciplined learner with a problem-solving mindset, receptive to feedback, and skilled at decomposing complex problems into clear, logical solutions. I consistently upskill and adapt quickly to new technologies, applying them effectively to real-world scenarios.`;

const HomeTab = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen pt-28 pb-20 px-6 flex flex-col items-center"
    >
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-8">
        {/* Profile Photo */}
        <ProfilePhoto />

        {/* Codeforces Rating */}
        <AnimatedCounter
          target={1145}
          label="CODEFORCES"
          duration={2}
        />

        {/* Social Links */}
        <SocialLinks />

        {/* About Me Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full mt-8"
        >
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-2xl sm:text-3xl font-bold text-center mb-8 gradient-text"
          >
            About Me
          </motion.h2>
          <TextReveal text={aboutText} delay={0.6} />
        </motion.div>
      </div>
    </motion.div>
  );
};

export default HomeTab;
