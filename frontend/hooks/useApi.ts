import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getDashboardStats,
  getRecentPredictions,
  getRiskDistribution,
  getAnalytics,
  getHistory,
  predictVoice,
  predictHandwriting,
  predictMultiModal,
} from "@/lib/api";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboardStats"],
    queryFn: getDashboardStats,
  });
}

export function useRecentPredictions(limit = 10) {
  return useQuery({
    queryKey: ["recentPredictions", limit],
    queryFn: () => getRecentPredictions(limit),
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: getAnalytics,
  });
}

export function useHistory(skip = 0, limit = 20, modality?: string, riskLevel?: string) {
  return useQuery({
    queryKey: ["history", skip, limit, modality, riskLevel],
    queryFn: () => getHistory(skip, limit, modality, riskLevel),
  });
}

export function usePredictVoice() {
  return useMutation({
    mutationFn: ({ file, includeExplainability }: { file: File; includeExplainability?: boolean }) =>
      predictVoice(file, includeExplainability),
  });
}

export function usePredictHandwriting() {
  return useMutation({
    mutationFn: ({ file, drawingType }: { file: File; drawingType?: string }) =>
      predictHandwriting(file, drawingType),
  });
}

export function usePredictFusion() {
  return useMutation({
    mutationFn: ({ voiceFile, drawingFile, fusionMethod }: { voiceFile: File; drawingFile: File; fusionMethod?: string }) =>
      predictMultiModal(voiceFile, drawingFile, fusionMethod),
  });
}
