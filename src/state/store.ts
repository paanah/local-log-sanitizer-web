import { create } from 'zustand';
import {
  DetectionCandidate,
  CandidateStatus,
  EntityType,
  Confidence,
  ReplaceScope,
  AppSettings,
  ReplacementMapping,
  DEFAULT_SETTINGS,
} from '../types';
import { runDetection } from '../detection/detector';
import { MappingEngine } from '../replacement/mappingEngine';
import { applySanitization } from '../replacement/replacer';
import { uid } from '../utils/helpers';

// ─── Store Types ─────────────────────────────────────────────────────────────

interface AppState {
  // Text
  inputText: string;
  sanitizedText: string;

  // Detection
  candidates: DetectionCandidate[];
  highlightedCandidateId: string | null;

  // Mapping
  mappingEngine: MappingEngine;
  mappings: ReplacementMapping[];

  // Settings
  settings: AppSettings;

  // UI state
  showSettings: boolean;
  showMappingInspector: boolean;
  contextMenu: { x: number; y: number; selectedText: string; selStart: number; selEnd: number } | null;
  toastMessage: string | null;

  // Actions
  setInputText: (text: string) => void;
  detect: () => void;
  approveCandidate: (id: string) => void;
  ignoreCandidate: (id: string) => void;
  approveHighConfidence: () => void;
  approveAll: () => void;
  setCandidateType: (id: string, type: EntityType) => void;
  setCandidateScope: (id: string, scope: ReplaceScope) => void;
  setCandidateToken: (id: string, token: string) => void;
  manualMark: (text: string, type: EntityType, scope: ReplaceScope) => void;
  addToAllowlist: (value: string) => void;
  removeFromAllowlist: (value: string) => void;
  applySanitization: () => void;
  resetMapping: () => void;
  clearAll: () => void;
  setHighlightedCandidate: (id: string | null) => void;
  setShowSettings: (show: boolean) => void;
  setShowMappingInspector: (show: boolean) => void;
  setContextMenu: (menu: AppState['contextMenu']) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  showToast: (message: string) => void;
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => ({
  inputText: '',
  sanitizedText: '',
  candidates: [],
  highlightedCandidateId: null,
  mappingEngine: new MappingEngine(),
  mappings: [],
  settings: { ...DEFAULT_SETTINGS },
  showSettings: false,
  showMappingInspector: false,
  contextMenu: null,
  toastMessage: null,

  setInputText: (text: string) => {
    set({ inputText: text });
    const { settings } = get();
    if (settings.autoDetectOnPaste && text.trim()) {
      // Trigger detection after input
      setTimeout(() => get().detect(), 50);
    }
  },

  detect: () => {
    const { inputText, settings, mappingEngine } = get();
    const rawCandidates = runDetection(inputText, settings);

    // Assign replacement tokens
    const candidates = rawCandidates.map(c => ({
      ...c,
      replacementToken: mappingEngine.getOrCreate(c.rawValue, c.entityType),
    }));

    set({ candidates });

    if (settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  approveCandidate: (id: string) => {
    set(state => ({
      candidates: state.candidates.map(c =>
        c.id === id ? { ...c, status: CandidateStatus.APPROVED } : c
      ),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  ignoreCandidate: (id: string) => {
    set(state => ({
      candidates: state.candidates.map(c =>
        c.id === id ? { ...c, status: CandidateStatus.IGNORED } : c
      ),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  approveHighConfidence: () => {
    set(state => ({
      candidates: state.candidates.map(c =>
        c.confidence === Confidence.HIGH && c.status === CandidateStatus.SUGGESTED
          ? { ...c, status: CandidateStatus.APPROVED }
          : c
      ),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  approveAll: () => {
    set(state => ({
      candidates: state.candidates.map(c =>
        c.status === CandidateStatus.SUGGESTED
          ? { ...c, status: CandidateStatus.APPROVED }
          : c
      ),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  setCandidateType: (id: string, type: EntityType) => {
    const { mappingEngine } = get();
    set(state => ({
      candidates: state.candidates.map(c => {
        if (c.id !== id) return c;
        const newToken = mappingEngine.getOrCreate(c.rawValue, type);
        return { ...c, entityType: type, replacementToken: newToken };
      }),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  setCandidateScope: (id: string, scope: ReplaceScope) => {
    set(state => ({
      candidates: state.candidates.map(c =>
        c.id === id ? { ...c, scope } : c
      ),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  setCandidateToken: (id: string, token: string) => {
    const { mappingEngine } = get();
    set(state => ({
      candidates: state.candidates.map(c => {
        if (c.id !== id) return c;
        mappingEngine.set(c.rawValue, c.entityType, token);
        return { ...c, replacementToken: token };
      }),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  manualMark: (text: string, type: EntityType, scope: ReplaceScope) => {
    if (!text.trim()) return;
    const { mappingEngine, inputText, candidates } = get();

    // Check if already exists
    const existing = candidates.find(
      c => c.rawValue === text && c.entityType === type
    );
    if (existing) {
      // Just approve it
      get().approveCandidate(existing.id);
      return;
    }

    const token = mappingEngine.getOrCreate(text, type);
    const start = inputText.indexOf(text);

    const newCandidate: DetectionCandidate = {
      id: uid(),
      start: start >= 0 ? start : 0,
      end: start >= 0 ? start + text.length : text.length,
      rawValue: text,
      entityType: type,
      confidence: Confidence.HIGH,
      status: CandidateStatus.MANUAL,
      replacementToken: token,
      scope,
      source: 'manual',
      occurrenceCount: countOccurrences(inputText, text),
    };

    set(state => ({
      candidates: [...state.candidates, newCandidate],
    }));

    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  addToAllowlist: (value: string) => {
    set(state => ({
      settings: {
        ...state.settings,
        allowlist: [...new Set([...state.settings.allowlist, value])],
      },
      candidates: state.candidates.filter(c => c.rawValue.toLowerCase() !== value.toLowerCase()),
    }));
    if (get().settings.autoPreviewUpdate) {
      setTimeout(() => get().applySanitization(), 10);
    }
  },

  removeFromAllowlist: (value: string) => {
    set(state => ({
      settings: {
        ...state.settings,
        allowlist: state.settings.allowlist.filter(v => v.toLowerCase() !== value.toLowerCase()),
      },
    }));
  },

  applySanitization: () => {
    const { inputText, candidates, mappingEngine } = get();
    const sanitized = applySanitization(inputText, candidates, mappingEngine);
    set({
      sanitizedText: sanitized,
      mappings: mappingEngine.getAll(),
    });
  },

  resetMapping: () => {
    const { mappingEngine } = get();
    mappingEngine.reset();
    set({ candidates: [], sanitizedText: '', mappings: [] });
  },

  clearAll: () => {
    const { mappingEngine } = get();
    mappingEngine.reset();
    set({
      inputText: '',
      sanitizedText: '',
      candidates: [],
      mappings: [],
      highlightedCandidateId: null,
    });
  },

  setHighlightedCandidate: (id: string | null) => set({ highlightedCandidateId: id }),
  setShowSettings: (show: boolean) => set({ showSettings: show }),
  setShowMappingInspector: (show: boolean) => set({ showMappingInspector: show }),
  setContextMenu: (menu) => set({ contextMenu: menu }),

  updateSettings: (partial: Partial<AppSettings>) => {
    set(state => ({
      settings: { ...state.settings, ...partial },
    }));
  },

  showToast: (message: string) => {
    set({ toastMessage: message });
    setTimeout(() => set({ toastMessage: null }), 3000);
  },
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function countOccurrences(text: string, value: string): number {
  if (!value) return 0;
  let count = 0;
  let pos = 0;
  while ((pos = text.indexOf(value, pos)) !== -1) {
    count++;
    pos += value.length;
  }
  return count;
}
