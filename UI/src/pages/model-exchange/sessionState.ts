import type { MLTask, ModelType, WizardStep, TrainingRunSummary } from './tools/automl-wizard/types';

const SESSION_STORAGE_KEY = 'model-exchange-session-state';

export interface WizardSessionSnapshot {
  step: WizardStep;
  completedSteps: number[];
  mlTask: MLTask;
  datasetId: string | null;
  datasetName: string | null;
  targetColumn: string;
  featureColumns: string[];
  selectedModels: ModelType[];
  autoMode: boolean;
  trainTestSplit: number;
  nfolds: number;
  maxModels: number;
  maxRuntimeSecs: number;
  runId: string | null;
  clusteringRunId: string | null;
}

export interface ModelExchangeSessionState {
  updatedAt: number;
  view: 'dashboard' | 'wizard';
  statusLabel: string;
  wizard: WizardSessionSnapshot | null;
  recentRun: TrainingRunSummary | null;
}

export const DEFAULT_SESSION_STATE: ModelExchangeSessionState = {
  updatedAt: 0,
  view: 'dashboard',
  statusLabel: '',
  wizard: null,
  recentRun: null,
};

export function loadModelExchangeSessionState(): ModelExchangeSessionState {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return DEFAULT_SESSION_STATE;
    const parsed = JSON.parse(raw) as Partial<ModelExchangeSessionState>;
    return {
      ...DEFAULT_SESSION_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_SESSION_STATE;
  }
}

export function saveModelExchangeSessionState(state: ModelExchangeSessionState): void {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore persistence errors */
  }
}
