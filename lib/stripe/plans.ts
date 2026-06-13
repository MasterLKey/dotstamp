import type { Plan } from "./index";

export interface PlanLimits {
  dynamicCodes: number | "unlimited";
  staticCodes: "unlimited";
  brandPresets: number | "unlimited";
  bulkGenerate: number;
  analytics: boolean;
  teamSeats: number;
  sharedBrandKit: boolean;
  csvExport: boolean;
  folderPermissions: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    dynamicCodes: 3,
    staticCodes: "unlimited",
    brandPresets: 1,
    bulkGenerate: 0,
    analytics: false,
    teamSeats: 1,
    sharedBrandKit: false,
    csvExport: false,
    folderPermissions: false,
  },
  pro: {
    dynamicCodes: "unlimited",
    staticCodes: "unlimited",
    brandPresets: "unlimited",
    bulkGenerate: 50,
    analytics: true,
    teamSeats: 1,
    sharedBrandKit: false,
    csvExport: true,
    folderPermissions: false,
  },
  team: {
    dynamicCodes: "unlimited",
    staticCodes: "unlimited",
    brandPresets: "unlimited",
    bulkGenerate: 500,
    analytics: true,
    teamSeats: 5,
    sharedBrandKit: true,
    csvExport: true,
    folderPermissions: true,
  },
};

export function getPlanLimit<K extends keyof PlanLimits>(
  plan: Plan,
  feature: K
): PlanLimits[K] {
  return PLAN_LIMITS[plan][feature];
}

export function canUseDynamicCodes(
  plan: Plan,
  currentDynamicCount: number
): boolean {
  const limit = PLAN_LIMITS[plan].dynamicCodes;
  if (limit === "unlimited") return true;
  return currentDynamicCount < limit;
}

export function canUseBrandPresets(
  plan: Plan,
  currentPresetCount: number
): boolean {
  const limit = PLAN_LIMITS[plan].brandPresets;
  if (limit === "unlimited") return true;
  return currentPresetCount < limit;
}
