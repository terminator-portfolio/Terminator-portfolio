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

/** Original Windows XP Notepad icon (notepad.ico) for обо_мне.txt */
export function XPNotepadIcon({ size = 40, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/notepad.png" alt="Notepad" size={size} className={className} />;
}

/** Authentic classic yellow Windows XP open folder icon */
export function XPFolderIcon({ size = 40, className = '' }: IconProps) {
  return <XPAssetIcon src="./assets/xp-icons/folder_xp.png" alt="Folder" size={size} className={className} />;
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

/** Authentic Windows XP video file icon (.mp4 / .wmv): crisp XP document page with film frame + WMP9 orb */
export function XPVideoFileIcon({ size = 48, className = '' }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`shrink-0 select-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.35)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="xpDocPaper" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="72%" stopColor="#f1f5fb" />
          <stop offset="100%" stopColor="#d7e2f2" />
        </linearGradient>
        <linearGradient id="xpDocFold" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c5d4ea" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id="xpWmpFileOrb" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#9edbff" />
          <stop offset="55%" stopColor="#1b6be0" />
          <stop offset="100%" stopColor="#0a2c7a" />
        </radialGradient>
      </defs>
      {/* Classic Windows XP white document sheet with folded corner */}
      <path
        d="M8 4 H30 L40 14 V44 H8 Z"
        fill="url(#xpDocPaper)"
        stroke="#6d86aa"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Subtle top-left gloss */}
      <path d="M9.5 5.5 H29.5 V15 H38.5 V42.5 H9.5 Z" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.85" />
      {/* Folded top-right page dog-ear */}
      <path d="M30 4 L40 14 H30 Z" fill="url(#xpDocFold)" stroke="#6d86aa" strokeWidth="1.2" strokeLinejoin="round" />

      {/* Dark metallic filmstrip header inside the file sheet */}
      <rect x="11.5" y="12.5" width="16" height="4" rx="0.6" fill="#2b3d59" />
      <rect x="13" y="13.5" width="2.2" height="2" fill="#dce8f8" />
      <rect x="16.8" y="13.5" width="2.2" height="2" fill="#dce8f8" />
      <rect x="20.6" y="13.5" width="2.2" height="2" fill="#dce8f8" />
      <rect x="24.4" y="13.5" width="2" height="2" fill="#dce8f8" />

      {/* Classic Windows Media Player 9 colorful badge centered on the file */}
      <g transform="translate(24, 29)">
        <path d="M0 -11 A11 11 0 0 1 11 0 L7.6 0 A7.6 7.6 0 0 0 0 -7.6 Z" fill="#22c55e" />
        <path d="M11 0 A11 11 0 0 1 0 11 L0 7.6 A7.6 7.6 0 0 0 7.6 0 Z" fill="#facc15" />
        <path d="M0 11 A11 11 0 0 1 -11 0 L-7.6 0 A7.6 7.6 0 0 0 0 7.6 Z" fill="#3b82f6" />
        <path d="M-11 0 A11 11 0 0 1 0 -11 L0 -7.6 A7.6 7.6 0 0 0 -7.6 0 Z" fill="#ef4444" />
        <circle cx="0" cy="0" r="7.8" fill="url(#xpWmpFileOrb)" stroke="#0f255c" strokeWidth="0.9" />
        <ellipse cx="-2" cy="-3.2" rx="3.4" ry="1.8" fill="#ffffff" opacity="0.35" />
        <polygon points="-2.2,-3.8 4.4,0 -2.2,3.8" fill="#ffffff" />
      </g>
    </svg>
  );
}

/** Authentic Windows XP Paint (mspaint.exe) icon from user attachment */
export function XPPaintIcon({ size = 44, className = '' }: IconProps) {
  return (
    <XPAssetIcon
      src="./assets/xp-icons/paint_custom.png"
      alt="Paint"
      size={size}
      className={className}
    />
  );
}


