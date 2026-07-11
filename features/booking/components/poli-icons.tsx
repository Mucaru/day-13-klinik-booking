function IconWrapper({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-6 h-6"
    >
      {children}
    </svg>
  );
}

export function StethoscopeIcon() {
  return (
    <IconWrapper>
      <path d="M5 3v6a4 4 0 0 0 8 0V3" />
      <path d="M9 15a5 5 0 0 0 5-5" />
      <circle cx="19" cy="17" r="2.5" />
      <path d="M14 10v2a5 5 0 0 0 5 5" />
    </IconWrapper>
  );
}

export function ToothIcon() {
  return (
    <IconWrapper>
      <path d="M12 3c-2.5 0-4.5 1.3-4.5 3.8 0 1.6.4 2.3.4 4.2 0 2.3-1 4-1 6.4 0 1.5.7 2.6 1.6 2.6 1.3 0 1.2-2.8 2-4.6.3-.7.7-1 1.5-1s1.2.3 1.5 1c.8 1.8.7 4.6 2 4.6.9 0 1.6-1.1 1.6-2.6 0-2.4-1-4.1-1-6.4 0-1.9.4-2.6.4-4.2C16.5 4.3 14.5 3 12 3Z" />
    </IconWrapper>
  );
}

export function BabyIcon() {
  return (
    <IconWrapper>
      <circle cx="12" cy="8" r="4" />
      <path d="M9 8a1 1 0 1 0 0-0.01M15 8a1 1 0 1 0 0-0.01" />
      <path d="M9.5 10.5c.7.6 1.6.9 2.5.9s1.8-.3 2.5-.9" />
      <path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    </IconWrapper>
  );
}

export function HeartPulseIcon() {
  return (
    <IconWrapper>
      <path d="M12 20s-7-4.4-9.5-9C1 7.8 2.5 4 6 4c2 0 3.3 1.2 4 2.3C10.7 5.2 12 4 14 4c3.5 0 5 3.8 3.5 7-.4.9-1 1.8-1.8 2.7" />
      <path d="M3 12h3l1.5-3L10 15l1.5-3H16" />
    </IconWrapper>
  );
}

export function AppleIcon() {
  return (
    <IconWrapper>
      <path d="M12 6c-.5-1.5-2-2.5-3.5-2.5" />
      <path d="M15.5 10c1.5 0 3 1.5 3 4.5 0 3.5-2.5 6.5-5 6.5-1 0-1.5-.5-2.5-.5s-1.5.5-2.5.5c-2.5 0-5-3-5-6.5 0-3 1.5-4.5 3-4.5 1.2 0 1.8.5 2.5.5s1.3-.5 2.5-.5c1 0 1.8.3 2.5.8" />
    </IconWrapper>
  );
}

export function StarOfLifeIcon() {
  return (
    <IconWrapper>
      <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />
      <circle cx="12" cy="12" r="2.5" />
    </IconWrapper>
  );
}

/**
 * Mapping nama poli (lowercase, partial match) ke icon yang relevan.
 * Fallback ke StarOfLifeIcon kalau nama poli tidak dikenali.
 */
export function getPoliIcon(namaPoli: string) {
  const nama = namaPoli.toLowerCase();
  if (nama.includes("gigi")) return ToothIcon;
  if (nama.includes("anak")) return BabyIcon;
  if (nama.includes("kia")) return HeartPulseIcon;
  if (nama.includes("gizi")) return AppleIcon;
  if (nama.includes("umum")) return StethoscopeIcon;
  return StarOfLifeIcon;
}