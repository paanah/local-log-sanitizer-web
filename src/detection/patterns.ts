import { EntityType, Confidence } from '../types';

export interface PatternDef {
  name: string;
  regex: RegExp;
  entityType: EntityType;
  confidence: Confidence;
  /** If true, only match within value portions of key=value pairs */
  valueOnly?: boolean;
}

// ─── Regex Patterns ──────────────────────────────────────────────────────────

const IPV4 = /\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\/\d{1,2})?(?::\d{1,5})?\b/g;

const IPV6 = /\b(?!\d{1,2}:\d{2}:\d{2}\b)(?:[0-9a-fA-F]{1,4}:){2,7}(?:[0-9a-fA-F]{1,4}|:)(?:\/\d{1,3})?\b/g;

const EMAIL = /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/g;

const UUID_PATTERN = /\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b/g;

const BEARER_TOKEN = /(?:Bearer\s+)([A-Za-z0-9\-._~+/]+=*)/g;

const BASIC_AUTH = /(?:Basic\s+)([A-Za-z0-9+/]+=*)/g;

const JWT = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g;

const COOKIE_SESSION = /(?:(?:session[_-]?id|sess[_-]?id|JSESSIONID|PHPSESSID|ASP\.NET_SessionId|sid|token|csrf[_-]?token|auth[_-]?token|access[_-]?token|refresh[_-]?token)\s*[=:]\s*)([A-Za-z0-9\-._~+/]{16,}=*)/gi;

const DOMAIN_USER = /\b([A-Za-z][A-Za-z0-9.\-]{0,14})\\([A-Za-z][A-Za-z0-9._\-]{0,63})\b/g;

const UPN = /\b[A-Za-z][A-Za-z0-9._\-]{0,63}@[A-Za-z][A-Za-z0-9.\-]*\.(local|internal|corp|ad|intra|lan|company|net)\b/gi;

const FQDN = /\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.){2,}[a-zA-Z]{2,}\b/g;

const HOSTNAME_KV = /(?:(?:hostname|host|computer[_-]?name|server[_-]?name|machine[_-]?name|src[_-]?host|dst[_-]?host|device[_-]?name)\s*[=:]\s*)([A-Za-z][A-Za-z0-9\-_.]{2,63})/gi;

const WIN_PATH = /(?:[A-Za-z]:\\(?:[^\s\\/:*?"<>|]+\\)*[^\s\\/:*?"<>|]+)|(?:\\\\[A-Za-z0-9\-_.]+\\[^\s\\]+(?:\\[^\s\\]+)*)/g;

const POSIX_PATH = /(?:\/(?:home|Users|tmp|var|opt|etc|root)\/[^\s:;,'")\]}>]+)/g;

const URL_PATTERN = /https?:\/\/[^\s'")\]}>]+/g;

const HIGH_ENTROPY_TOKEN = /\b[A-Za-z0-9+/\-_]{32,}={0,2}\b/g;

const USERNAME_KV = /(?:(?:user(?:name)?|login|account|owner|creator|author|assignee|actor|initiator|member|requester|submitter|operator)\s*[=:]\s*"?)([A-Za-z][A-Za-z0-9._\-]{1,63})/gi;

// ─── Pattern Registry ────────────────────────────────────────────────────────

export const PATTERNS: PatternDef[] = [
  // HIGH confidence
  { name: 'email', regex: EMAIL, entityType: EntityType.EMAIL, confidence: Confidence.HIGH },
  { name: 'ipv4', regex: IPV4, entityType: EntityType.IP, confidence: Confidence.HIGH },
  { name: 'ipv6', regex: IPV6, entityType: EntityType.IP, confidence: Confidence.HIGH },
  { name: 'uuid', regex: UUID_PATTERN, entityType: EntityType.UUID, confidence: Confidence.HIGH },
  { name: 'bearer', regex: BEARER_TOKEN, entityType: EntityType.TOKEN, confidence: Confidence.HIGH },
  { name: 'basic_auth', regex: BASIC_AUTH, entityType: EntityType.TOKEN, confidence: Confidence.HIGH },
  { name: 'jwt', regex: JWT, entityType: EntityType.TOKEN, confidence: Confidence.HIGH },
  { name: 'cookie_session', regex: COOKIE_SESSION, entityType: EntityType.TOKEN, confidence: Confidence.HIGH, valueOnly: true },

  // MEDIUM confidence
  { name: 'domain_user', regex: DOMAIN_USER, entityType: EntityType.USER, confidence: Confidence.MEDIUM },
  { name: 'upn', regex: UPN, entityType: EntityType.USER, confidence: Confidence.MEDIUM },
  { name: 'fqdn', regex: FQDN, entityType: EntityType.DOMAIN, confidence: Confidence.MEDIUM },
  { name: 'hostname_kv', regex: HOSTNAME_KV, entityType: EntityType.HOST, confidence: Confidence.MEDIUM, valueOnly: true },
  { name: 'win_path', regex: WIN_PATH, entityType: EntityType.PATH, confidence: Confidence.MEDIUM },
  { name: 'posix_path', regex: POSIX_PATH, entityType: EntityType.PATH, confidence: Confidence.MEDIUM },
  { name: 'url', regex: URL_PATTERN, entityType: EntityType.DOMAIN, confidence: Confidence.MEDIUM },

  // LOW confidence
  { name: 'username_kv', regex: USERNAME_KV, entityType: EntityType.USER, confidence: Confidence.LOW, valueOnly: true },
  { name: 'high_entropy', regex: HIGH_ENTROPY_TOKEN, entityType: EntityType.TOKEN, confidence: Confidence.LOW },
];
