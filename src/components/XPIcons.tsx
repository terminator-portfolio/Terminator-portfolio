/**
 * Authentic Windows XP Luna icons extracted directly as transparent PNGs
 * from the original Windows XP icon set in /public/assets/xp-icons/.
 */

interface IconProps {
  size?: number;
  className?: string;
}

interface XPAssetIconProps extends IconProps {
  src: string;
  alt: string;
  shortcut?: boolean;
}

function XPAssetIcon({ src, alt, size = 40, className = '', shortcut = false }: XPAssetIconProps) {
  const showShortcut = shortcut && size >= 28;
  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        draggable={false}
        className="w-full h-full object-contain drop-shadow-[0_2px_3px_rgba(0,0,0,0.38)] pointer-events-none"
      />
      {showShortcut && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-[13px] h-[13px] bg-white border border-[#52525b] flex items-center justify-center shadow-sm pointer-events-none"
        >
          <svg viewBox="0 0 12 12" className="w-[9px] h-[9px]">
            <path d="M2 10 L9 3 M4.2 3 H9 V7.8" fill="none" stroke="#111827" strokeWidth="1.9" strokeLinecap="square" />
          </svg>
        </span>
      )}
    </span>
  );
}

/** Original Windows XP My Computer (my_computer.ico) */
export function XPMyComputerIcon({ size = 40, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/my_computer.png" alt="My Computer" size={size} className={className} />;
}

/** Classic Microsoft Word Document icon for обо_мне.txt */
export function XPNotepadIcon({ size = 40, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/word_doc.png" alt="New Word Document" size={size} className={className} />;
}

/** Original Windows XP Explorer Folder (explorer.ico) */
export function XPFolderIcon({ size = 40, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/explorer.png" alt="Portfolio Folder" size={size} className={className} />;
}

/** Classic Winamp lightning bolt icon */
export function XPWinampIcon({ size = 40, className = '' }: IconProps) {
  return (
    <XPAssetIcon
      src="./assets/xp-icons/winamp_custom.png"
      alt="Winamp"
      size={size}
      className={className}
    />
  );
}

/** Original Windows XP Keys / Credentials Vault (credential_manager.ico) */
export function XPZipArchiveIcon({ size = 40, className = '' }: IconProps) {
  return (
    <XPAssetIcon src="./assets/xp-icons/credentials.png" alt="Secret Archive" size={size} className={className} />
  );
}

/** Original Windows XP Mail & Contacts Shortcut (mail.ico) */
export function XPContactsIcon({ size = 40, className = '' }: IconProps) {
  return (
    <XPAssetIcon
      src="./assets/xp-icons/mail.png"
      alt="Contacts"
      size={size}
      className={className}
      shortcut
    />
  );
}

/** Original Windows XP Software Installer Box + CD (add_remove_programs_and_features.ico) */
export function XPUpgradeExeIcon({ size = 40, className = '' }: IconProps) {
  return (
    <XPAssetIcon
      src="./assets/xp-icons/upgrade_programs.png"
      alt="AI OS 2027 Upgrade"
      size={size}
      className={className}
    />
  );
}

/** Original Windows XP Recycle Bin Full (recycle_bin_full.ico) */
export function XPRecycleBinIcon({ size = 40, className = '' }: IconProps) {
  return (
    <XPAssetIcon src="./assets/xp-icons/recycle_bin_full.png" alt="Recycle Bin" size={size} className={className} />
  );
}

/** Original Windows XP Info Speech Bubble (info.ico) — for XP Update Balloon */
export function XPInfoBalloonIcon({ size = 24, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/info.png" alt="System Info" size={size} className={className} />;
}

/** Original Windows XP Hardware Drive (add_hardware.ico) */
export function XPHardDriveIcon({ size = 36, className = '' }: IconProps) {
  return (
    <XPAssetIcon src="./assets/xp-icons/hardware_drive.png" alt="Local Disk" size={size} className={className} />
  );
}

/** Original Windows XP CD / Software Disc (upgrade_programs.png) */
export function XPCdDriveIcon({ size = 36, className = '' }: IconProps) {
  return (
    <XPAssetIcon src="./assets/xp-icons/upgrade_programs.png" alt="Optical Drive" size={size} className={className} />
  );
}

/** Original Windows XP Admin Tools / Archive (admin_tools.ico) */
export function XPFloppyIcon({ size = 36, className = '' }: IconProps) {
  return (
    <XPAssetIcon src="./assets/xp-icons/admin_tools.png" alt="Archive Drive" size={size} className={className} />
  );
}

/** Classic Windows Media Player 9 colorful ring orb icon (top-left of WMP9 XP window) */
export function XPWindowsMediaPlayerIcon({ size = 18, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="wmpOrbCore" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#8fd3ff" />
          <stop offset="55%" stopColor="#1b6be0" />
          <stop offset="100%" stopColor="#0a2c7a" />
        </radialGradient>
      </defs>
      {/* Colorful outer XP ring quadrants */}
      <path d="M12 1.5 A10.5 10.5 0 0 1 22.5 12 L19 12 A7 7 0 0 0 12 5 Z" fill="#22c55e" />
      <path d="M22.5 12 A10.5 10.5 0 0 1 12 22.5 L12 19 A7 7 0 0 0 19 12 Z" fill="#facc15" />
      <path d="M12 22.5 A10.5 10.5 0 0 1 1.5 12 L5 12 A7 7 0 0 0 12 19 Z" fill="#3b82f6" />
      <path d="M1.5 12 A10.5 10.5 0 0 1 12 1.5 L12 5 A7 7 0 0 0 5 12 Z" fill="#ef4444" />
      {/* Glossy blue center play orb */}
      <circle cx="12" cy="12" r="7.5" fill="url(#wmpOrbCore)" stroke="#0f255c" strokeWidth="0.8" />
      <polygon points="10,8.5 16.2,12 10,15.5" fill="#ffffff" />
    </svg>
  );
}
