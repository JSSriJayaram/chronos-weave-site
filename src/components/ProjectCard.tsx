import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Cpu, Code, Zap, Radio } from "lucide-react";

interface Project {
  title: string;
  techStack: string;
  description: string[];
  icon: "cpu" | "code" | "zap" | "radio";
}

const iconMap = {
  cpu: Cpu,
  code: Code,
  zap: Zap,
  radio: Radio,
};

interface ProjectCardProps {
  project: Project;
  index: number;
}

const ProjectCard = ({ project, index }: ProjectCardProps) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);
  const Icon = iconMap[project.icon];

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
    setMousePosition({ x: x * 5, y: y * 5 });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="project-card min-w-[350px] md:min-w-[450px] flex-shrink-0 snap-center"
      style={{
        transform: `perspective(1000px) rotateX(${-mousePosition.y}deg) rotateY(${mousePosition.x}deg)`,
        transition: "transform 0.1s ease-out",
      }}
    >
      {/* Icon */}
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-primary" />
      </div>

      {/* Title */}
      <h3 className="text-xl font-bold mb-2">{project.title}</h3>

      {/* Tech Stack */}
      <div className="mb-4">
        <span className="text-sm font-semibold text-primary">Tech Stack: </span>
        <span className="text-sm text-muted-foreground">{project.techStack}</span>
      </div>

      {/* Description */}
      <ul className="space-y-2">
        {project.description.map((desc, i) => (
          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
            {desc}
          </li>
        ))}
      </ul>
    </motion.div>
  );
};

export default ProjectCard;
