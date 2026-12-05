// All the text and links on the site live here. Edit this file to update the portfolio.

export const profile = {
  name: "J.S. Sri Jayaram",
  role: "AI / ML Engineer",
  tagline:
    "I build machine learning and computer vision systems, from million-record entity matching to models that run on edge hardware.",
  about: [
    "I'm a Computer Science undergraduate at Amrita Vishwa Vidyapeetham, Coimbatore (2023 to 2027), with a minor in IoT and a CGPA of 8.13.",
    "My focus is machine learning, computer vision and OCR. My embedded background (STM32, ESP32, MQTT) means I can take a model all the way to the device that has to act on it.",
  ],
  resumeUrl: "https://drive.google.com/file/d/18peXEsBaQ-Tmws0gpLKlfK5wfb1kjaiT/view?usp=sharing",
  email: "padmaganeshjayaram@gmail.com",
  collegeEmail: "cb.sc.u4cse23255@cb.students.amrita.edu",
};

export const links = {
  github: "https://github.com/JSSriJayaram",
  leetcode: "https://leetcode.com/u/JS_Sri_Jayaram/",
  codeforces: "https://codeforces.com/profile/maranacoders",
  linkedin: "https://www.linkedin.com/in/srijayaram-sampathganesh020206/",
};

export const codeforcesHandle = "maranacoders";

export const solved = { leetcode: "350+", codeforces: "130+" };

export interface Project {
  title: string;
  tag: string;
  summary: string;
  metric?: { value: string; label: string };
  stack: string[];
  repo?: string;
}

export const projects: Project[] = [
  {
    title: "Extreme Defocus Text Deblurring",
    tag: "Main research · HDC 2021",
    summary:
      "Makes badly out-of-focus text readable again. I measured the camera's blur, lens distortion and noise, trained a compact U-Net on camera-matched synthetic pages, and added diffusion refinement. Builds on the challenge-winning approach by Trippe et al.",
    metric: { value: "16 / 20", label: "blur levels reach 70% with my CRNN OCR" },
    stack: ["PyTorch", "U-Net", "Diffusion", "Curriculum learning"],
  },
  {
    title: "Business Entity Resolution",
    tag: "Amazon ML Challenge 2026 · Team LowkeyLegends",
    summary:
      "Matched 1.73M business records against 10M noisy candidates across three countries, using TF-IDF blocking, a LightGBM cascade, a graph stage and XLM-R / mDeBERTa cross-encoders.",
    metric: { value: "0.976", label: "macro F0.5, public leaderboard" },
    stack: ["Python", "LightGBM", "Transformers", "TF-IDF"],
    repo: "https://github.com/JSSriJayaram/amazon-ml-challenge-2026-entity-resolution",
  },
  {
    title: "Region-Aware Compression for Scene Text",
    tag: "Research · Under review",
    summary:
      "Finds text with CRAFT, smooths the background hard, keeps the text sharp and encodes with H.264. Smaller files than H.264 with the text nearly as clear.",
    metric: { value: "30%", label: "smaller than H.264 at CRF 18" },
    stack: ["Python", "OpenCV", "CRAFT", "H.264"],
    repo: "https://github.com/JSSriJayaram/text-aware-video-compression",
  },
  {
    title: "Industrial Predictive Maintenance",
    tag: "Machine learning",
    summary:
      "Predicts machine failures from sensor readings on the AI4I 2020 dataset: cleaned data in SQLite, five tuned classifiers and an LSTM experiment. LightGBM was chosen on validation.",
    metric: { value: "0.961", label: "ROC-AUC on held-out rows" },
    stack: ["Python", "LightGBM", "PyTorch", "SQLite"],
  },
  {
    title: "Edge-AI Battery Early Warning",
    tag: "Edge ML · Hardware",
    summary:
      "An ESP32 reads flame, gas, temperature and vibration sensors. A model running locally on a Raspberry Pi decides whether to keep charging or cut off.",
    metric: { value: "0.988", label: "macro F1 reproducing health bands" },
    stack: ["Python", "Gradient Boosting", "ESP32", "Raspberry Pi"],
    repo: "https://github.com/JSSriJayaram/battery-health-management",
  },
  {
    title: "Competitive Assist for Codeforces",
    tag: "LLM application",
    summary:
      "Full-stack app that analyses Codeforces performance, finds weak areas and uses the Gemini API for pattern analysis.",
    stack: ["Python", "TypeScript", "React", "Gemini API"],
  },
  {
    title: "NYC Taxi Big Data Platform",
    tag: "Big data",
    summary:
      "A pipeline over 7.6M taxi trips: HDFS ingestion, MapReduce jobs, Hive analytics and HBase lookups.",
    stack: ["Java", "Hadoop", "Hive", "HBase"],
    repo: "https://github.com/JSSriJayaram/bda_capstone2",
  },
  {
    title: "RFID Smart Voting System",
    tag: "Embedded",
    summary:
      "STM32 firmware that authenticates voters by RFID card, blocks duplicate votes and shows live status.",
    stack: ["Embedded C", "STM32", "SPI", "RFID"],
  },
  {
    title: "Smart Attendance System",
    tag: "Embedded",
    summary:
      "Stores attendance as bit fields (one integer per 32 students) and uses DMA for a very small memory footprint.",
    stack: ["Embedded C", "STM32", "DMA", "I2C"],
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "ML & Computer Vision",
    items: ["TensorFlow", "PyTorch", "OpenCV", "CNNs", "Deep Learning", "OCR", "Image Processing"],
  },
  { group: "Languages", items: ["Python", "C / C++", "Java", "JavaScript", "SQL", "Embedded C"] },
  { group: "Build & Ship", items: ["FastAPI", "React", "MySQL", "Git", "Linux"] },
  { group: "Edge & IoT", items: ["STM32", "ESP32", "MQTT", "SPI", "Sensor pipelines"] },
  {
    group: "Core CS",
    items: ["DSA", "OOP", "Operating Systems", "Computer Networks", "DBMS", "System Design"],
  },
];

export const beyondCode = [
  "Goalkeeper for the college handball team",
  "Finalist, Gokulashtami Tamil skit competition",
];

// One colour per project, in project order.
export const accents = [
  "#ff9d5c",
  "#38e1ff",
  "#a98bff",
  "#ff7ac6",
  "#ffc14d",
  "#4df0b0",
  "#5c9dff",
  "#ff7d7d",
  "#b8f24a",
];

// One network per project (same order as `projects`).
// Each layer is a real step of that project; the number is how many neurons to draw.
export const networks: { form: "grid" | "ring"; layers: [string, number][] }[] = [
  {
    form: "grid",
    layers: [["Capture", 2], ["Split & calibrate", 4], ["Remove background", 1], ["Blur kernel", 7], ["Lens distortion", 9], ["Synthetic data", 4], ["Undistort", 1], ["Encoder", 4], ["Bottleneck", 1], ["Decoder", 5], ["Training", 6], ["Curriculum", 5], ["Diffusion", 4], ["OCR", 2], ["Decoding", 1]],
  },
  {
    form: "grid",
    layers: [["Normalise", 25], ["TF-IDF blocking", 20], ["LightGBM filter", 16], ["LightGBM matcher", 12], ["Graph stage", 9], ["Cross-encoders", 6], ["Combiner", 1]],
  },
  {
    form: "grid",
    layers: [["Frame", 36], ["CRAFT", 16], ["RefineNet", 9], ["QuadTree", 4], ["DCT", 16], ["Compressed", 36]],
  },
  {
    form: "ring",
    layers: [["Sensor readings", 3], ["SQLite", 6], ["Preprocessing", 9], ["Five models + LSTM", 14], ["Failure flag", 2]],
  },
  {
    form: "ring",
    layers: [["4 sensors", 4], ["MQTT", 1], ["Boosted trees", 10], ["Decision", 8], ["Charge / cut-off", 2]],
  },
  {
    form: "ring",
    layers: [["Contest history", 12], ["Weak areas", 8], ["Gemini API", 16], ["Insights", 5]],
  },
  {
    form: "grid",
    layers: [["HDFS", 9], ["MapReduce", 25], ["Hive", 12], ["HBase", 6]],
  },
  {
    form: "ring",
    layers: [["RFID card", 1], ["SPI", 4], ["STM32 check", 9], ["Vote record", 4], ["Status", 2]],
  },
  {
    form: "grid",
    layers: [["RFID", 1], ["SPI", 4], ["32-bit register", 32], ["DMA", 6], ["I2C LEDs", 8]],
  },
];
