import type { Language } from '../i18n';

// ─── Entity Types ────────────────────────────────────────────────────────────

export enum EntityType {
  USER = 'USER',
  HOST = 'HOST',
  DOMAIN = 'DOMAIN',
  EMAIL = 'EMAIL',
  IP = 'IP',
  TOKEN = 'TOKEN',
  PATH = 'PATH',
  FILE = 'FILE',
  UUID = 'UUID',
  KEEP = 'KEEP',
}

export enum Confidence {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum CandidateStatus {
  SUGGESTED = 'SUGGESTED',
  APPROVED = 'APPROVED',
  IGNORED = 'IGNORED',
  MANUAL = 'MANUAL',
}

export enum ReplaceScope {
  SINGLE = 'SINGLE',
  EXACT_ALL = 'EXACT_ALL',
  NORMALIZED_ALL = 'NORMALIZED_ALL',
}

// ─── Core Interfaces ─────────────────────────────────────────────────────────

export interface DetectionCandidate {
  id: string;
  start: number;
  end: number;
  rawValue: string;
  entityType: EntityType;
  confidence: Confidence;
  status: CandidateStatus;
  replacementToken: string;
  scope: ReplaceScope;
  source: 'auto' | 'manual';
  occurrenceCount: number;
}

export interface ReplacementMapping {
  entityType: EntityType;
  rawValue: string;
  replacementToken: string;
  matchMode: ReplaceScope;
  source: 'auto' | 'manual';
}

export interface ProtectedSpan {
  start: number;
  end: number;
  type: 'key' | 'structure';
}

// ─── Settings ────────────────────────────────────────────────────────────────

export interface AppSettings {
  language: Language;
  autoDetectOnPaste: boolean;
  autoPreviewUpdate: boolean;
  darkMode: boolean;
  pathHandlingMode: 'whole' | 'segments';
  preserveDomainPrefix: boolean;
  confidenceThreshold: Confidence;
  allowlist: string[];
  normalizedMatchingByType: Record<EntityType, boolean>;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  autoDetectOnPaste: true,
  autoPreviewUpdate: true,
  darkMode: true,
  pathHandlingMode: 'segments',
  preserveDomainPrefix: true,
  confidenceThreshold: Confidence.LOW,
  allowlist: [
    'cmd.exe', 'powershell.exe', 'svchost.exe', 'msiexec.exe',
    'explorer.exe', 'notepad.exe', 'taskmgr.exe', 'regedit.exe',
    'root', 'administrator', 'system', 'SYSTEM', 'NT AUTHORITY',
    'localhost', '127.0.0.1', '::1', '0.0.0.0',
    'true', 'false', 'null', 'none', 'undefined',
    'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS',
    'HTTP/1.1', 'HTTP/2', 'HTTPS',
  ],
  normalizedMatchingByType: {
    [EntityType.USER]: true,
    [EntityType.HOST]: true,
    [EntityType.DOMAIN]: true,
    [EntityType.EMAIL]: true,
    [EntityType.IP]: false,
    [EntityType.TOKEN]: false,
    [EntityType.PATH]: false,
    [EntityType.FILE]: false,
    [EntityType.UUID]: false,
    [EntityType.KEEP]: false,
  },
};

// ─── Entity Type Metadata ────────────────────────────────────────────────────

export const ENTITY_COLORS: Record<EntityType, string> = {
  [EntityType.USER]: '#60a5fa',
  [EntityType.HOST]: '#f97316',
  [EntityType.DOMAIN]: '#a78bfa',
  [EntityType.EMAIL]: '#34d399',
  [EntityType.IP]: '#f87171',
  [EntityType.TOKEN]: '#fbbf24',
  [EntityType.PATH]: '#38bdf8',
  [EntityType.FILE]: '#e879f9',
  [EntityType.UUID]: '#fb923c',
  [EntityType.KEEP]: '#6b7280',
};

export const ENTITY_LABELS: Record<EntityType, string> = {
  [EntityType.USER]: 'User',
  [EntityType.HOST]: 'Host',
  [EntityType.DOMAIN]: 'Domain',
  [EntityType.EMAIL]: 'Email',
  [EntityType.IP]: 'IP',
  [EntityType.TOKEN]: 'Token',
  [EntityType.PATH]: 'Path',
  [EntityType.FILE]: 'File',
  [EntityType.UUID]: 'UUID',
  [EntityType.KEEP]: 'Keep',
};
