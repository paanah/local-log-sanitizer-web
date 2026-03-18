const BUILTIN_ALLOWLIST = new Set([
  // Common Windows processes
  'cmd.exe', 'powershell.exe', 'svchost.exe', 'msiexec.exe',
  'explorer.exe', 'notepad.exe', 'taskmgr.exe', 'regedit.exe',
  'csrss.exe', 'lsass.exe', 'services.exe', 'winlogon.exe',
  'dwm.exe', 'conhost.exe', 'dllhost.exe', 'wininit.exe',
  'searchindexer.exe', 'spoolsv.exe', 'wmiprvse.exe',
  'taskhost.exe', 'taskhostw.exe', 'rundll32.exe',
  // Common Linux/macOS processes
  'bash', 'sh', 'zsh', 'fish', 'cron', 'systemd', 'init',
  'sshd', 'nginx', 'apache2', 'httpd',
  // Common system accounts
  'root', 'administrator', 'system', 'SYSTEM',
  'NT AUTHORITY', 'NT AUTHORITY\\SYSTEM', 'NT AUTHORITY\\LOCAL SERVICE',
  'NT AUTHORITY\\NETWORK SERVICE', 'LOCAL SERVICE', 'NETWORK SERVICE',
  'nobody', 'www-data', 'daemon',
  // Common network values
  'localhost', '127.0.0.1', '::1', '0.0.0.0',
  // Common literals
  'true', 'false', 'null', 'none', 'undefined', 'N/A', 'n/a',
  // HTTP methods
  'GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS',
  'HTTP/1.0', 'HTTP/1.1', 'HTTP/2', 'HTTPS',
  // Common log levels
  'INFO', 'WARN', 'ERROR', 'DEBUG', 'TRACE', 'FATAL', 'CRITICAL',
  // MITRE terms
  'T1059', 'T1053', 'T1055', 'T1021', 'T1078', 'T1105',
]);

export function isAllowlisted(value: string, userAllowlist: string[]): boolean {
  const lower = value.toLowerCase();
  for (const item of BUILTIN_ALLOWLIST) {
    if (item.toLowerCase() === lower) return true;
  }
  for (const item of userAllowlist) {
    if (item.toLowerCase() === lower) return true;
  }
  return false;
}

export function getBuiltinAllowlist(): string[] {
  return Array.from(BUILTIN_ALLOWLIST);
}
