// ------------------------------------------------------------------
// Custom SVG icon set (stroke 1.5, currentColor) - PRD 9.4
// ------------------------------------------------------------------

interface IconProps {
  size?: number;
  className?: string;
  filled?: boolean;
}

const base = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
});

export const HomeIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5Z" />
    {filled && <path d="M9.5 21v-6.5h5V21h-5Z" fill="var(--ig-bg, #fff)" stroke="none" />}
  </svg>
);

export const SearchIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={filled ? 2.2 : 1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="7" fill={filled ? "currentColor" : "none"} />
    {filled && <circle cx="11" cy="11" r="4.5" fill="var(--ig-bg, #fff)" stroke="none" />}
    <path d="m20 20-3.2-3.2" />
  </svg>
);

export const ReelsIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2.5" y="3.5" width="19" height="17" rx="4" />
    {!filled && (
      <>
        <path d="M2.5 8.5h19" />
        <path d="m8 3.5 3 5M13 3.5l3 5" />
      </>
    )}
    {filled && (
      <>
        <path d="M2.5 8.5h19" stroke="var(--ig-bg, #fff)" strokeWidth="1.5" fill="none" />
        <path d="m8 3.5 3 5M13 3.5l3 5" stroke="var(--ig-bg, #fff)" strokeWidth="1.5" fill="none" />
        <path d="m10.5 12 4 2.5-4 2.5v-5Z" fill="var(--ig-bg, #fff)" stroke="none" />
      </>
    )}
    {!filled && <path d="m10.5 12 4 2.5-4 2.5v-5Z" />}
  </svg>
);

/** Instagram DM / share paper-plane (2024–2026 nav + action rails). */
export const MessengerIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 2 11.4 12.6" />
    <path d="M22 2 15 22l-3.6-9.4L2 9 22 2Z" />
    {filled && (
      <path d="M22 2 11.4 12.6" fill="none" stroke="var(--ig-bg, #000)" strokeWidth="1.6" />
    )}
  </svg>
);

export const ProfileIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="8" r="3.8" />
    <path d="M4.5 20.5c1.6-3.6 4.6-5.2 7.5-5.2s5.9 1.6 7.5 5.2" />
  </svg>
);

export const HeartIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg {...base(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M12 20.5S3 15.5 3 9.7C3 6.5 5.4 4 8.3 4c1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2C18.6 4 21 6.5 21 9.7c0 5.8-9 10.8-9 10.8Z" />
  </svg>
);

export const CommentIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg {...base(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M21 12c0 4-4 7-9 7-1.2 0-2.4-.2-3.4-.6L3 20l1.7-4.2C3.6 14.7 3 13.4 3 12c0-4 4-7 9-7s9 3 9 7Z" />
  </svg>
);

export const ShareIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg {...base(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
    <path d="M12 16V4" />
    <path d="m7 9 5-5 5 5" />
  </svg>
);

export const BookmarkIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg {...base(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" />
  </svg>
);

export const PlusIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const DotsIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const MusicIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </svg>
);

export const CameraIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

export const InstagramLogo = ({ size = 28, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-label="Instagram">
    <path
      d="M14 4h20a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H14A10 10 0 0 1 4 34V14A10 10 0 0 1 14 4Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <circle cx="24" cy="24" r="8.5" fill="none" stroke="currentColor" strokeWidth="3.2" />
    <circle cx="33.5" cy="14.5" r="2.2" fill="currentColor" />
  </svg>
);

export const BackIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);

export const CheckIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const CloseIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const SunIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

export const MoonIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </svg>
);

export const PlayIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)} fill="currentColor" stroke="none">
    <path d="M8 5.5v13l11-6.5-11-6.5Z" />
  </svg>
);

export const GridIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

export const TaggedIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M20 12.5 12.5 20H4v-8.5L11.5 4 20 12.5Z" />
    <circle cx="8.5" cy="8.5" r="1.5" />
  </svg>
);

export const SettingsIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1" />
  </svg>
);

export const LogoutIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4" />
    <path d="m15 17 5-5-5-5" />
    <path d="M20 12H9" />
  </svg>
);

export const MenuIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export const NewMessageIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 8l9 6 9-6" />
  </svg>
);

export const InfoIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8v.01" />
  </svg>
);

export const KeyIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="8" cy="15" r="4.5" />
    <path d="m11 12 8-8M16 7l2.5 2.5M13.5 9.5 16 12" />
  </svg>
);

export const ShieldIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Z" />
    <path d="m9 12 2 2 4-4.5" />
  </svg>
);

export const ClockIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </svg>
);

export const EmailIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="M3 8l9 6 9-6" />
  </svg>
);

export const LockIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <rect x="5" y="10" width="14" height="10" rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
  </svg>
);

export const ChartIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
  </svg>
);

export const UsersIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c1-3 3.5-4.5 6.5-4.5S15 17 15.5 20" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 15.8c1.8.6 3.2 1.9 4 4.2" />
  </svg>
);

export const Spinner = ({ size = 20, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={`animate-spin ${className ?? ""}`}>
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const BoltIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)} fill="currentColor" stroke="none">
    <path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z" />
  </svg>
);

export const LinkIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5" />
    <path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5" />
  </svg>
);

export const EyeOffIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M3 3l18 18" />
    <path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 5 9 7a13.7 13.7 0 0 1-2.4 3.2M6.6 6.6A13.6 13.6 0 0 0 3 12c0 2 4 7 9 7 1.6 0 3.1-.5 4.4-1.3" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

export const SendIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="m3 11 18-8-8 18-2.5-7.5L3 11Z" />
  </svg>
);

export const VerifiedBadge = ({ size = 14, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 1.5 15 4l3.6-.5 1 3.5 3.2 1.8-1.3 3.4 1.3 3.4-3.2 1.8-1 3.5L15 20.7l-3 2.5-3-2.5-3.6.5-1-3.5L1.2 15.6l1.3-3.4-1.3-3.4 3.2-1.8 1-3.5L9 4l3-2.5Zm-1.2 13.4 5.5-5.5-1.4-1.4-4.1 4.1-1.8-1.8-1.4 1.4 3.2 3.2Z" />
  </svg>
);

export const EyeIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const UsersPlusIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c1-3 3.5-4.5 6.5-4.5S15 17 15.5 20" />
    <path d="M19 8v6M16 11h6" />
  </svg>
);

export const FileIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M6 2.5h8l4 4V21a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" />
    <path d="M14 2.5V7h4" />
  </svg>
);

export const LightbulbIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1.1 2h4.8c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z" />
  </svg>
);

export const HandshakeIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="m11 17 2 2 7-7-2-2-5 5-2-2" />
    <path d="m9 15-2 2-5-5 2-2 5 5M14 6l-2 2-2-2M9 6 5 10l2 2 4-4" />
  </svg>
);

export const MegaphoneIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M3 10v4h3l4 4V6L6 10H3Z" />
    <path d="M14 8a4 4 0 0 1 0 8M17 6a7.5 7.5 0 0 1 0 12" />
  </svg>
);

export const QRCodeIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <path d="M14 14h3v3h-3zM19 17h2v2h-2zM17 19h2v2h-2zM14 19h2v2h-2zM21 14h-1.5" />
  </svg>
);

export const BagIcon = ({ size = 24, className, filled }: IconProps) => (
  <svg {...base(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M6 8h12l1 13H5L6 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const LocationIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const StarIcon = ({ size = 16, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7-6.2-3.6L5.8 21l1.4-7L2 9.4l7-.8L12 2Z" />
  </svg>
);

export const ChevronDownIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)} strokeWidth={2.2}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** Threads wordmark-style glyph used on the profile header. */
export const ThreadsIcon = ({ size = 24, className }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9.3 8.4c1-.9 2.2-1.4 3.5-1.4 2.8 0 4.7 1.8 4.7 4.6 0 3.4-2.4 5.8-6 5.8-3.2 0-5.5-2.2-5.5-5.4 0-4 3.2-7.2 7.6-7.2 3.2 0 5.8 1.6 7.1 4.1" />
    <path d="M9.8 12.2c0-1.5 1.2-2.5 2.7-2.5 2.2 0 3.4 1.8 2.6 4.1-.7 2-2.6 3-4.4 2.3-1.4-.6-1.9-2-1.9-3.9Z" />
  </svg>
);

export const ComposeIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)} strokeWidth={1.7}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
    <path d="M8 15.5V13l7.2-7.2a1.2 1.2 0 0 1 1.7 0l1.3 1.3a1.2 1.2 0 0 1 0 1.7L11 16H8.5" />
  </svg>
);

export const PinIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M9 10.5 5.5 14l4.5 4.5 3.5-3.5" />
    <path d="m14 15 5.5-5.5L16 6l-5.2 1.6L9 10.5" />
    <path d="m8 16-4.5 4.5" />
  </svg>
);

export const CropIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M6 3v15h15" />
    <path d="M3 6h15v15" />
  </svg>
);

export const HeartSlashIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M12 20.5S3 15.5 3 9.7C3 6.5 5.4 4 8.3 4c1.6 0 3 .8 3.7 2 .7-1.2 2.1-2 3.7-2C18.6 4 21 6.5 21 9.7c0 2.1-.9 4-2.4 5.8" />
    <path d="m3 3 18 18" />
  </svg>
);

export const RepostIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <path d="M17 1.8 21 5.8 17 9.8" />
    <path d="M3 11.2V9a4 4 0 0 1 4-4h14" />
    <path d="M7 22.2 3 18.2 7 14.2" />
    <path d="M21 12.8V15a4 4 0 0 1-4 4H3" />
  </svg>
);

export const ContactsIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="12" cy="8.5" r="3.2" />
    <path d="M6 19c.8-2.8 3-4.2 6-4.2s5.2 1.4 6 4.2" />
    <path d="M4 4.5h2M4 9h2M4 13.5h2" />
  </svg>
);

export const UserPlusSmallIcon = ({ size = 24, className }: IconProps) => (
  <svg {...base(size, className)}>
    <circle cx="10" cy="8" r="3.3" />
    <path d="M3.5 19.5c.9-3.2 3.4-4.8 6.5-4.8s5.6 1.6 6.5 4.8" />
    <path d="M19 8v6M16 11h6" />
  </svg>
);

export const FriendsToggleIcon = ({ size = 24, className }: IconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 18"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
  >
    <circle cx="11" cy="9" r="6.2" fill="currentColor" stroke="none" />
    <circle cx="21" cy="9" r="6.2" />
  </svg>
);
