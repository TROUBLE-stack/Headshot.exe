// Fix: Removed circular self-import of 'EmulatorTweaks' and 'SystemOptimizationPlan' as they are defined within this file.

export enum DeviceType {
  ANDROID = "Android",
  IPHONE = "iPhone",
  PC_EMULATOR = "PC Emulator"
}

export interface EmulatorTweaks {
  performance: {
    cpuCores: string;
    ramAllocation: string;
  };
  display: {
    resolution: string;
    engineSettings: string;
  };
  sensitivity: {
    emulatorX: number;
    emulatorY: number;
  };
  specialTweak?: {
    value: string;
    description: string;
  };
}

export interface OptimizationStep {
  title: string;
  shortDescription: string;
  detailedSteps: string;
}

export interface SystemOptimizationPlan {
  checklist: OptimizationStep[];
  adbCommands: string;
}

export interface ErrorAnalysis {
  explanation: string;
  solutionSteps: string[];
}

// --- New Types for History and Profile ---

export enum HistoryType {
    PRO_TIP = 'Pro Tip',
    PC_CONFIG = 'PC Config',
    MOBILE_CONFIG = 'Mobile Config',
    GFX_CONFIG = 'GFX Config',
    SYSTEM_PLAN = 'System Optimization Plan',
}

export type HistoryItemData = 
    | string 
    | { regeditContent: string; emulatorTweaks: EmulatorTweaks | null }
    | SystemOptimizationPlan;

export interface HistoryItem {
    id: string;
    type: HistoryType;
    timestamp: number;
    data: HistoryItemData;
    // For context, we can store what generated it
    context?: string; 
}

export interface DeviceProfileData {
    // Mobile
    modelName?: string;
    androidVersion?: string;
    iosVersion?: string;
    // PC
    dpi?: string;
    emulator?: string;
    inGameGeneralSensi?: string;
    inGameRedDotSensi?: string;
    cpu?: string;
    gpu?: string;
    ram?: string;
}