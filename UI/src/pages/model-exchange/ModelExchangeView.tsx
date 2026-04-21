import { useState, useEffect, useCallback } from 'react';
import Dashboard from './Dashboard';
import AutoMLWizard from './tools/automl-wizard/AutoMLWizard';
import { useModelExchangeNav } from './ModelExchangeNavContext';
import type { TrainingRunSummary } from './tools/automl-wizard/types';
import {
  DEFAULT_SESSION_STATE,
  loadModelExchangeSessionState,
  saveModelExchangeSessionState,
  type ModelExchangeSessionState,
  type WizardSessionSnapshot,
} from './sessionState';

export default function ModelExchangeView() {
  const [view, setView] = useState<'dashboard' | 'wizard'>('dashboard');
  const [wizardInitialRun, setWizardInitialRun] = useState<TrainingRunSummary | null>(null);
  const [sessionState, setSessionState] = useState<ModelExchangeSessionState>(() => loadModelExchangeSessionState());
  const { setWizardNav } = useModelExchangeNav();

  const clearWizardInitial = useCallback(() => setWizardInitialRun(null), []);
  const updateSessionState = useCallback((next: Partial<ModelExchangeSessionState>) => {
    setSessionState((prev) => {
      const merged: ModelExchangeSessionState = {
        ...prev,
        ...next,
        updatedAt: Date.now(),
      };
      saveModelExchangeSessionState(merged);
      return merged;
    });
  }, []);

  const updateWizardSnapshot = useCallback((wizard: WizardSessionSnapshot, statusLabel: string) => {
    updateSessionState({ wizard, statusLabel, view: 'wizard' });
  }, [updateSessionState]);

  const handleResumeSession = useCallback(() => {
    if (sessionState.recentRun && sessionState.wizard?.step === 4) {
      setWizardInitialRun(sessionState.recentRun);
      setView('wizard');
      return;
    }
    setWizardInitialRun(null);
    setView('wizard');
  }, [sessionState]);

  useEffect(() => {
    if (view === 'wizard') {
      setWizardNav(true, () => {
        setWizardInitialRun(null);
        setView('dashboard');
        updateSessionState({ view: 'dashboard' });
      });
      updateSessionState({ view: 'wizard' });
    } else {
      setWizardNav(false, null);
      updateSessionState({ view: 'dashboard' });
    }
    return () => setWizardNav(false, null);
  }, [view, setWizardNav, updateSessionState]);

  if (view === 'wizard') {
    return (
      <AutoMLWizard
        initialOpenRun={wizardInitialRun}
        initialSession={sessionState.wizard}
        onSessionChange={updateWizardSnapshot}
        onInitialOpenConsumed={clearWizardInitial}
      />
    );
  }

  return (
    <Dashboard
      onStartProject={() => {
        setWizardInitialRun(null);
        updateSessionState({
          ...DEFAULT_SESSION_STATE,
          statusLabel: 'Starting a new AutoML session',
          view: 'wizard',
        });
        setView('wizard');
      }}
      onOpenRunResults={(run) => {
        setWizardInitialRun(run);
        updateSessionState({
          recentRun: run,
          statusLabel: `Reviewing run results for ${run.dataset_name || run.run_id.slice(0, 8)}`,
          view: 'wizard',
        });
        setView('wizard');
      }}
      sessionState={sessionState}
      onResumeSession={handleResumeSession}
    />
  );
}
