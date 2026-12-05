// Everything about the deblurring project: images are real outputs and the
// numbers come from the project's own reports and result files.

const img = (path: string) => `/deblur/${path}.jpg`;

// One image per pipeline step (same order as the deblurring steps).
export const stepImages: ({ src: string; caption: string } | null)[] = [
  { src: img("steps/02"), caption: "Raw blurred photo, level 9 (training sample)" },
  { src: img("steps/01"), caption: "The matching sharp photo: the target" },
  { src: img("steps/04"), caption: "After subtracting the background photo" },
  { src: img("steps/06"), caption: "The learned level 9 kernel and its profile" },
  { src: img("steps/05b"), caption: "How far undistortion moves each pixel" },
  { src: img("steps/30"), caption: "Text, then blur, then noise: one synthetic pair" },
  { src: img("steps/05"), caption: "Exactly what the U-Net receives" },
  { src: img("unet/u02"), caption: "Real activations, encoder 2" },
  { src: img("unet/u05"), caption: "Real activations, bottleneck" },
  { src: img("steps/21"), caption: "U-Net output with the background added back" },
  { src: img("steps/22"), caption: "Crop comparison after training" },
  { src: img("exp/curriculum"), caption: "Curriculum outputs on hard levels" },
  { src: img("diffusion/B"), caption: "Reverse denoising, level 12" },
  { src: img("test/l14-strip"), caption: "Level 14 test: blurred, U-Net, diffusion, sharp" },
  null,
];

export const unetLayers: [string, string][] = [
  ["u00", "Intro pool"], ["u01", "Encoder 1"], ["u02", "Encoder 2"], ["u03", "Encoder 3"],
  ["u04", "Encoder 4"], ["u05", "Bottleneck"], ["u06", "Upsample 4"], ["u07", "Decoder 4"],
  ["u08", "Upsample 3"], ["u09", "Decoder 3"], ["u10", "Upsample 2"], ["u11", "Decoder 2"],
  ["u12", "Upsample 1"], ["u13", "Decoder 1"], ["u14", "Restore"], ["u15", "Output"],
];

// Official 40 test images per level.
// [level, PSNR blurred, PSNR U-Net, SSIM, CRNN %, Mamba %]
export const testResults: [number, number, number, number, number, number][] = [
  [0, 20.81, 27.04, 0.912, 100, 100],
  [1, 22.53, 27.05, 0.936, 100, 100],
  [2, 19.18, 27.07, 0.937, 100, 100],
  [3, 17.37, 25.29, 0.933, 100, 100],
  [4, 16.29, 24.88, 0.93, 99.9, 99.9],
  [5, 15.73, 24.21, 0.925, 99.8, 99.8],
  [6, 15.41, 23.47, 0.924, 99.9, 99.7],
  [7, 15.18, 22.93, 0.915, 99.8, 99.8],
  [8, 14.5, 22.06, 0.917, 99.2, 98.9],
  [9, 14.38, 21.36, 0.912, 97.7, 97.7],
  [12, 14.12, 21.3, 0.91, 94.5, 94.1],
  [14, 13.97, 20.9, 0.907, 92, 92],
  [15, 13.9, 18.04, 0.88, 60.2, 62.8],
  [16, 13.07, 19.5, 0.895, 79, 77.1],
  [17, 12.93, 18.07, 0.883, 53.6, 50.5],
  [18, 12.62, 16.95, 0.877, 30.8, 25.7],
  [19, 12.48, 15.96, 0.864, 13.5, 7.6],
];

// Letters found on sample 43 (a training image): [blurred, U-Net].
export const sampleLetters: Record<number, [string, string]> = {
  0: ["28/28", "28/28"], 1: ["29/29", "29/29"], 2: ["30/30", "30/30"], 3: ["29/30", "30/30"],
  4: ["16/29", "29/29"], 5: ["5/30", "30/30"], 6: ["2/28", "28/28"], 7: ["2/30", "30/30"],
  8: ["0/29", "29/29"], 9: ["2/30", "30/30"], 12: ["0/30", "30/30"], 14: ["0/30", "30/30"],
  15: ["0/30", "29/30"], 16: ["0/30", "28/30"], 17: ["0/28", "19/28"], 18: ["0/29", "16/29"],
  19: ["0/29", "3/29"],
};

export const experiments: [string, string, string][] = [
  ["Curriculum learning", "L16 OCR 51% to 79%; L17 15.46 to 18.07 dB", "Biggest gain on hard levels"],
  ["Diffusion refinement", "Test OCR error: L12 39% to 32%, L14 46% to 39% (Tesseract)", "Useful, but costly to run"],
  ["Wiener deconvolution + U-Net", "Negative PSNR at levels 15 and 17", "Too ill-posed for linear inversion"],
  ["Low-resolution U-Net", "L17 15.98 dB, L15 15.74 dB", "Worse than curriculum"],
  ["Power-of-2 input size", "0.7 to 0.9 dB worse", "Keep native resolution"],
  ["Recognition-aware CTC loss", "No gain over the control run", "Did not transfer to test photos"],
  ["Richer blur models, L17", "All stall near 30% unexplained", "The blur model was not the weak point"],
  ["Noise check, L17", "Unexplained 18.7% vs sensor noise 19.6%", "At the noise floor"],
  ["Photo-swap test, L17", "Look-alike letters told apart only 60% of the time", "Information is physically lost"],
];

// Test accuracy before and after fine-tuning the OCR on restored images.
export const ocrFineTune: [number, number, number][] = [
  [15, 59.9, 67.4], [16, 79.3, 80.8], [17, 55.2, 70.3], [18, 31.8, 49.5], [19, 13.2, 28.9],
];

// [level, English OCR only, English + language model]
export const languageModel: [number, number, number][] = [
  [15, 87.5, 93.2], [16, 83.7, 91.2], [17, 62.9, 69.7], [18, 66.2, 73.7], [19, 56.6, 65.4],
];

export const blindResults: [string, string, string][] = [
  ["True level given", "94.7%", "23.00 dB"],
  ["Level estimated, calibration photo", "94.2%", "22.24 dB"],
  ["Level estimated, no calibration", "85.6%", "19.46 dB"],
  ["Level estimated, one flat-field", "69.9%", "18.70 dB"],
];
