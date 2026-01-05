import { motion } from "framer-motion";
import ProjectCard from "./ProjectCard";

const projects = [
  {
    title: "Industrial IoT: Predictive Maintenance",
    techStack: "Python, TensorFlow, MQTT, Node-RED",
    description: [
      "IoT predictive maintenance for industrial equipment",
      "Real-time sensor data via MQTT; analyzes vibration, temp, pressure",
      "TensorFlow anomaly detection; reduces downtime",
    ],
    icon: "cpu" as const,
  },
  {
    title: "Competitive Assist for Codeforces",
    techStack: "Python, TypeScript, Node.js, React, Gemini API",
    description: [
      "Full-stack app analyzing Codeforces performance",
      "Identifies weak areas; Gemini API for pattern analysis",
      "React frontend + Node.js backend; AI-driven insights",
    ],
    icon: "code" as const,
  },
  {
    title: "Smart Voting System",
    techStack: "Embedded C, STM32 BlackPill, RFID, SPI, I2C",
    description: [
      "Embedded voting with RFID authentication and real-time LED counting",
      "SPI for RFID, I2C for LED; prevents duplicate voting",
    ],
    icon: "zap" as const,
  },
  {
    title: "Smart Attendance System (Ongoing)",
    techStack: "Embedded C, STM32, RFID, SPI, I2C, DMA",
    description: [
      "Bit manipulation: each integer represents 32 students",
      "DMA for efficient memory; faster than array-based methods",
      "RFID via SPI, LED via I2C; minimal memory footprint",
    ],
    icon: "radio" as const,
  },
];

const ProjectsSection = () => {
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
        My Projects
      </motion.h3>
      
      <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory custom-scrollbar -mx-4 px-4">
        {projects.map((project, index) => (
          <ProjectCard key={project.title} project={project} index={index} />
        ))}
      </div>
    </motion.div>
  );
};

export default ProjectsSection;
