// What appears under each project. Index matches `projects` (0, deblurring, has
// its own page). Every number comes from that project's code or result files.

const shot = (path: string, caption: string) => ({ src: `/projects/${path}.jpg`, caption });

export type Block =
  | { kind: "text"; title: string; body: string }
  | { kind: "images"; title: string; body?: string; items: { src: string; caption: string }[] }
  | { kind: "table"; title: string; body?: string; head: string[]; rows: (string | number)[][] };

export interface Story {
  headline: string;
  intro: string;
  stats: [string, string][];
  blocks: Block[];
  demo?: string; // heading for the interactive illustration
  source: string;
}

export const stories: Record<number, Story> = {
  1: {
    headline: "Finding the same business in ten million records.",
    intro:
      "Amazon ML Challenge 2026, a 72-hour hackathon, team LowkeyLegends. Three noisy sources of business names and addresses from the US, India and France. France never appears in the training data.",
    stats: [
      ["0.976", "macro F0.5, public leaderboard"],
      ["1.73M", "test businesses"],
      ["10.0M", "records searched"],
      ["98.2%", "pair recall after blocking"],
    ],
    blocks: [
      {
        kind: "images",
        title: "Score, version by version",
        items: [shot("entity/version_progress", "Macro F0.5 across versions")],
      },
      {
        kind: "table",
        title: "What changed each time",
        head: ["Version", "Main change", "Validation", "Leaderboard"],
        rows: [
          ["v1", "Blocking and a LightGBM cascade", "0.9607", "0.949"],
          ["v2", "Mined spelling variants, French rules", "0.9657", "0.954"],
          ["v3", "Top-20 blocking, house-number features", "0.9707", "0.960"],
          ["v4", "Reverse-competition features", "0.9729", "0.961"],
          ["v6", "More data, graph stage, XLM-R", "0.9797", "0.971"],
          ["v9", "Reverse retrieval, XLM-R and mDeBERTa", "0.9831", "0.976"],
          ["v10", "LightGBM combiner", "0.9839", "0.976"],
        ],
      },
      {
        kind: "images",
        title: "The data and the candidates",
        items: [
          shot("entity/noise_catalogue", "Kinds of noise in the records"),
          shot("entity/blocking_retrievers", "What each retriever contributes"),
          shot("entity/cascade_tradeoff", "Cascade: candidates kept against recall"),
          shot("entity/model_comparison", "Model comparison"),
        ],
      },
      {
        kind: "images",
        title: "Where it still fails",
        body: "About 44% of the remaining validation loss is true matches that never become candidates. France could not be validated: no French labels exist.",
        items: [
          shot("entity/remaining_loss", "Breakdown of the remaining loss"),
          shot("entity/unseen_country_simulation", "Simulating an unseen country"),
        ],
      },
      { kind: "text", title: "How it was evaluated", body: "Macro F0.5 per business, which weighs precision above recall; a business with no true match scores 1 only if nothing is predicted. Changes were judged on held-out training entities, then on the public leaderboard." },
      {
        kind: "table",
        title: "Experiments that did not help",
        head: ["Experiment", "Measured effect"],
        rows: [
          ["LightGBM + XGBoost ensemble", "+0.0004"],
          ["Collective similarity features", "+0.0008"],
          ["Dropping absolute retrieval features", "worse"],
          ["Self-training on an unseen-country simulation", "+0.0007"],
          ["Eligibility-aware reassignment decoder", "no change"],
          ["GBM stacker on logits only", "+0.0001"],
          ["Matching match counts to calibrate France", "wrong direction"],
        ],
      },
    ],
    source: "Figures and numbers from the project repository's README and docs.",
  },
  2: {
    headline: "Shrink the video, keep the words readable.",
    intro:
      "CRAFT finds text in each frame, the background is smoothed hard, text is left sharp, and the result is encoded with H.264. Compared on identical frames against plain H.264 and against simply downscaling, over 480 runs.",
    stats: [
      ["30%", "smaller than H.264 at CRF 18"],
      ["-0.56 dB", "text PSNR against H.264"],
      ["-8.39 dB", "the same, for downscaling"],
      ["480", "measured runs"],
    ],
    blocks: [
      {
        kind: "table",
        title: "Size saved compared with plain H.264",
        head: ["CRF", "Text-aware (proposed)", "Downscaling"],
        rows: [
          [18, "30.2%", "23.2%"],
          [22, "26.0%", "22.1%"],
          [26, "21.5%", "20.6%"],
          [30, "17.6%", "18.2%"],
          [34, "14.3%", "15.2%"],
        ],
      },
      {
        kind: "table",
        title: "What it costs the text",
        body: "OCR error is measured on the detected text region. It is a consistent proxy, not against hand-labelled ground truth.",
        head: ["Method", "Text PSNR change", "OCR error (proxy)"],
        rows: [
          ["Plain H.264", "baseline", "0.265"],
          ["Text-aware (proposed)", "-0.563 dB", "0.296"],
          ["Downscaling", "-8.388 dB", "0.399"],
          ["Same engine, no text mask", "-11.490 dB", "0.619"],
        ],
      },
      {
        kind: "images",
        title: "Quality and time against bitrate, clip by clip",
        body: "The honest trade-off: whole-frame similarity is lower than H.264 by design, and the pipeline is several times slower.",
        items: [0, 1, 2, 3].map((i) => shot(`video/clip0${i}`, `Clip ${i + 1}`)),
      },
      { kind: "text", title: "How it was evaluated", body: "Whole-frame SSIM, SSIM and PSNR inside the detected text regions, an OCR error proxy, output size and pipeline time. All four methods ran on identical frames and encoder settings, three repeats each." },
      {
        kind: "table",
        title: "Experiment: against standard codecs first",
        body: "An earlier DCT version on a 90-frame clip was larger and slower than the standard codecs. That led to the current design: keep H.264 as the encoder and only change what it is given.",
        head: ["Method", "Size (MB)", "SSIM", "PSNR (dB)", "Time (s)"],
        rows: [
          ["H.264", "0.26", "0.992", "48.38", "0.50"],
          ["H.265", "0.24", "0.994", "51.92", "1.06"],
          ["VP9", "0.22", "0.992", "52.36", "2.28"],
          ["First text-aware version", "0.75", "0.967", "33.59", "3.92"],
        ],
      },
    ],
    source: "From the final measurement run (main_v3) of the project's benchmark.",
  },
  3: {
    headline: "Which machine is about to fail?",
    intro:
      "Built on the AI4I 2020 dataset, which is synthetic. Sensor readings are cleaned and stored in SQLite, five classifiers are tuned with five-fold cross-validation, and an LSTM is tried on the sequence. LightGBM was chosen on validation.",
    stats: [
      ["0.961", "ROC-AUC"],
      ["0.769", "precision"],
      ["0.735", "recall"],
      ["2000", "held-out rows, 68 failures"],
    ],
    blocks: [
      {
        kind: "table",
        title: "Classifier comparison on held-out rows",
        head: ["Model", "Precision", "Recall", "F1", "ROC-AUC", "Missed", "False alarms"],
        rows: [
          ["LightGBM", "0.769", "0.735", "0.752", "0.961", 18, 15],
          ["XGBoost", "0.836", "0.676", "0.748", "0.962", 22, 9],
          ["Random forest", "0.759", "0.647", "0.698", "0.962", 24, 14],
          ["Decision tree", "0.721", "0.647", "0.682", "0.867", 24, 17],
          ["Logistic regression", "0.299", "0.603", "0.400", "0.903", 27, 96],
        ],
      },
      {
        kind: "images",
        title: "Outputs",
        items: [
          shot("maintenance/model_curves", "ROC and precision-recall curves"),
          shot("maintenance/tabular_LightGBM_confusion", "LightGBM confusion matrix"),
          shot("maintenance/feature_importance", "Which readings matter"),
          shot("maintenance/failure_patterns", "Failure patterns"),
          shot("maintenance/sensor_distributions", "Sensor distributions"),
          shot("maintenance/correlations", "Correlations"),
        ],
      },
      {
        kind: "images",
        title: "A negative result: the LSTM",
        body: "Predicting the next row's failure, the LSTM reached average precision 0.091, below a random forest on the same history (0.136). The data has no real timestamps, so this is not a forecasting claim.",
        items: [shot("maintenance/lstm_training", "LSTM training")],
      },
      { kind: "text", title: "How it was evaluated", body: "Stratified 60 / 20 / 20 split. Cross-validation used training data only, validation chose thresholds and the model, and the test rows were scored afterwards. With 3.4% failures, precision, recall and average precision matter more than accuracy." },
      {
        kind: "table",
        title: "Experiment: does a sequence model help?",
        body: "It did not. Both are weak, and the deep model was the weaker one.",
        head: ["Model", "Precision", "Recall", "F1", "Average precision"],
        rows: [
          ["LSTM (next row)", "0.063", "0.026", "0.036", "0.091"],
          ["Random forest on the same history", "0.139", "0.410", "0.208", "0.136"],
        ],
      },
      {
        kind: "table",
        title: "Experiment: did tuning help? (cross-validated average precision)",
        head: ["Model", "Default", "Tuned"],
        rows: [
          ["Decision tree", "0.361", "0.562"],
          ["Random forest", "0.705", "0.742"],
          ["Logistic regression", "0.451", "0.451"],
          ["XGBoost", "0.786", "0.784"],
          ["LightGBM", "0.773", "0.769"],
        ],
      },
    ],
    source: "From the project's generated report and result files.",
  },
  4: {
    headline: "A charging bay that cuts the power itself.",
    intro:
      "An ESP32 reads flame, gas, temperature, humidity and vibration and publishes over MQTT. A classifier on a Raspberry Pi decides whether to keep charging. The ESP32 also has its own flame fail-safe that works without a network.",
    stats: [
      ["0.988", "macro F1 reproducing health bands"],
      ["2759", "bench-collected rows"],
      ["844–873 ms", "telemetry transport delay"],
      ["3", "live trigger tests passed"],
    ],
    blocks: [
      {
        kind: "images",
        title: "The real hardware",
        items: [
          shot("battery/hardware_bench_wiring", "Sensors and ESP32 on the bench"),
          shot("battery/hardware_with_pi", "With the Raspberry Pi"),
        ],
      },
      {
        kind: "images",
        title: "From sensor to decision",
        items: [
          shot("battery/fig2_dataflow", "Data flow"),
          shot("battery/fig8_training_pipeline", "Training pipeline"),
          shot("battery/fig3_health_bands", "Health index bands"),
          shot("battery/fig5_latency", "Latency"),
        ],
      },
      {
        kind: "images",
        title: "Choosing the model",
        body: "The labels are the health-index bands computed by the rule formula, so the score says how well the model reproduces those rules from raw sensors. Gradient boosting won; PCA made every model worse.",
        items: [shot("battery/fig4_model_comparison", "Five models, with and without PCA")],
      },
      {
        kind: "table",
        title: "Experiments",
        head: ["Experiment", "Result"],
        rows: [
          ["20 configurations: 5 models × PCA × flame direction", "Gradient boosting without PCA won"],
          ["PCA from 7 features to 3", "Hurt every model: boosting 0.988 to 0.926, logistic 0.918 to 0.638"],
          ["Inverting the flame reading", "No measurable difference"],
          ["Isolation Forest on normal-only data", "Built as an unsupervised anomaly score"],
        ],
      },
      { kind: "text", title: "How it was evaluated", body: "Macro F1 and accuracy on a held-out split of 2,759 bench rows (0.988 and 0.996), plus live trigger tests: flame alone, gas alone and gas with vibration each cut charging in the next reading. A stopwatch-timed response measurement is still open." },
    ],
    source: "Figures and numbers from the project repository and report.",
  },
  5: {
    headline: "Turn contest history into a practice plan.",
    intro:
      "A full-stack app that reads a competitive programmer's Codeforces performance, finds weak areas and uses the Gemini API to analyse patterns.",
    stats: [
      ["Python", "analysis"],
      ["React", "frontend"],
      ["Gemini", "pattern analysis"],
    ],
    blocks: [],
    demo: "How a weak area shows up (illustration)",
    source: "No public repository or result files yet for this project.",
  },
  6: {
    headline: "7.6 million taxi trips, from raw files to fast lookups.",
    intro:
      "New York yellow taxi data through HDFS, MapReduce, Hive and HBase. Rows are keyed by vendor, pickup time and zone, with four column families so a query reads only what it needs.",
    stats: [
      ["7,637,676", "trips before cleaning"],
      ["7,551,425", "after cleaning"],
      ["1.13%", "rows removed"],
      ["4", "HBase column families"],
    ],
    blocks: [
      {
        kind: "table",
        title: "Cleaning, step by step",
        head: ["Step", "Rows removed", "Rows remaining"],
        rows: [
          ["Duplicates", "5,312", "7,632,364"],
          ["Invalid timestamps", "2,847", "7,629,517"],
          ["Unrealistic duration", "75,891", "7,553,626"],
          ["Invalid passenger count", "298", "7,553,328"],
          ["Invalid trip distance", "1,903", "7,551,425"],
        ],
      },
      {
        kind: "images",
        title: "What the trips show",
        items: [
          shot("taxi/hourly_demand_revenue", "Demand and revenue by hour"),
          shot("taxi/monthly_revenue_trend", "Monthly revenue"),
          shot("taxi/top_pickup_zones", "Busiest pickup zones"),
          shot("taxi/weekday_vs_weekend", "Weekday against weekend"),
          shot("taxi/payment_type_share", "Payment types"),
          shot("taxi/tip_behavior_analysis", "Tipping behaviour"),
          shot("taxi/zone_speed_vs_fare", "Speed against fare by zone"),
          shot("taxi/ratecode_yield", "Yield by rate code"),
        ],
      },
      { kind: "text", title: "How it was checked", body: "This is a data engineering project, so there is no model score. The checks are the cleaning counts above and HBase queries through the Java API: table creation, batch insert, get and delete, and five server-side filters." },
    ],
    source: "Charts and counts from the project repository.",
  },
  7: {
    headline: "One card, one vote.",
    intro:
      "STM32 firmware reads an RFID card through an MFRC522 reader over SPI, verifies it with interrupt-driven code, records the vote and refuses a second one from the same card.",
    stats: [
      ["STM32", "microcontroller"],
      ["SPI", "card reader bus"],
      ["RFID", "voter identity"],
    ],
    blocks: [],
    demo: "Tapping cards (illustration)",
    source: "No public repository or result files yet for this project.",
  },
  8: {
    headline: "Thirty-two students in one integer.",
    intro:
      "Attendance is stored as bit fields on an STM32, one 32-bit integer for 32 students, with DMA moving data and LEDs driven over I2C.",
    stats: [
      ["32", "students per integer"],
      ["1 bit", "per student"],
      ["DMA", "transfers without the CPU"],
    ],
    blocks: [],
    demo: "Flip the bits yourself",
    source: "No public repository or result files yet for this project.",
  },
};
