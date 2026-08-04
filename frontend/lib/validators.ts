import { z } from "zod";

export const patientSchema = z.object({
  name: z.string().min(2, "Patient name must be at least 2 characters"),
  age: z.number().min(1).max(120).optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

export const voiceUploadSchema = z.object({
  file: z.instanceof(File, { message: "Audio file is required" }),
  includeExplainability: z.boolean().default(true),
});

export const handwritingUploadSchema = z.object({
  file: z.instanceof(File, { message: "Handwriting image is required" }),
  drawingType: z.enum(["spiral", "meander", "circle"]).default("spiral"),
});

export const fusionUploadSchema = z.object({
  voiceFile: z.instanceof(File, { message: "Voice recording file is required" }),
  drawingFile: z.instanceof(File, { message: "Handwriting image file is required" }),
  fusionMethod: z.enum(["weighted_average", "meta_classifier"]).default("weighted_average"),
});

export type PatientFormData = z.infer<typeof patientSchema>;
export type VoiceUploadFormData = z.infer<typeof voiceUploadSchema>;
export type HandwritingUploadFormData = z.infer<typeof handwritingUploadSchema>;
export type FusionUploadFormData = z.infer<typeof fusionUploadSchema>;
