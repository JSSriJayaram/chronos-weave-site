import { motion } from "framer-motion";

interface TextRevealProps {
  text: string;
  delay?: number;
}

const TextReveal = ({ text, delay = 0 }: TextRevealProps) => {
  const lines = text.split(". ").filter(Boolean);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: delay,
      },
    },
  };

  const lineVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4 text-muted-foreground leading-relaxed max-w-2xl mx-auto"
    >
      {lines.map((line, index) => (
        <motion.p
          key={index}
          variants={lineVariants}
          className="text-base sm:text-lg"
        >
          {line.trim()}{index < lines.length - 1 ? "." : ""}
        </motion.p>
      ))}
    </motion.div>
  );
};

export default TextReveal;
