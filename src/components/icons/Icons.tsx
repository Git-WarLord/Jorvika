import React from "react";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

/**
 * Custom architectural SVG icon set authored on a single 24×24 grid
 * with a uniform 1.5px stroke, square caps, and miter joins.
 * Zero stock icon libraries.
 */
function BaseIcon({
  size = 24,
  className = "",
  children,
  ...props
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden={props["aria-label"] ? undefined : true}
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

/* --- Navigation & UI --- */

export function ArrowUpRight(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M6 18L18 6" />
      <path d="M9 6H18V15" />
    </BaseIcon>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 12H19" />
      <path d="M13 6L19 12L13 18" />
    </BaseIcon>
  );
}

export function ArrowLeft(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M20 12H5" />
      <path d="M11 6L5 12L11 18" />
    </BaseIcon>
  );
}

export function ArrowDown(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4V19" />
      <path d="M6 13L12 19L18 13" />
    </BaseIcon>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 8H21" />
      <path d="M3 16H21" />
    </BaseIcon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 5L19 19" />
      <path d="M19 5L5 19" />
    </BaseIcon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 5V19" />
      <path d="M5 12H19" />
    </BaseIcon>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12H19" />
    </BaseIcon>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 5L19 12L8 19V5Z" />
    </BaseIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12.5L10 17.5L19 6.5" />
    </BaseIcon>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="4" width="16" height="16" />
      <path d="M12 8V13" />
      <path d="M12 16.5V16.6" />
    </BaseIcon>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="8" y="8" width="12" height="12" />
      <path d="M16 8V4H4V16H8" />
    </BaseIcon>
  );
}

/* --- Service Geometric Marks --- */

export function ServiceMarketingIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="18" height="18" />
      <path d="M3 15L9 10L14 13L21 6" />
      <path d="M17 6H21V10" />
    </BaseIcon>
  );
}

export function ServiceSocialIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="11" height="11" />
      <rect x="10" y="10" width="11" height="11" />
    </BaseIcon>
  );
}

export function ServiceMetaAdsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2V5" />
      <path d="M12 19V22" />
      <path d="M2 12H5" />
      <path d="M19 12H22" />
    </BaseIcon>
  );
}

export function ServiceGoogleAdsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 19H20" />
      <path d="M4 14H13" />
      <path d="M4 9H17" />
      <path d="M4 5H10" />
      <path d="M17 14L20 11L17 8" />
    </BaseIcon>
  );
}

export function ServiceSoftwareIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="4" width="18" height="16" />
      <path d="M3 9H21" />
      <path d="M8 13L11 15.5L8 18" />
      <path d="M13 18H17" />
    </BaseIcon>
  );
}

export function ServiceEditingIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 3V17H21" />
      <path d="M3 7H17V21" />
      <path d="M10 14L14 10" />
    </BaseIcon>
  );
}

/* --- Process Geometric Marks --- */

export function ProcessDiscoverIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4V20" />
      <path d="M4 12H20" />
      <rect x="10.5" y="10.5" width="3" height="3" />
    </BaseIcon>
  );
}

export function ProcessBuildIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 20H21" />
      <rect x="4" y="12" width="6" height="8" />
      <rect x="10" y="7" width="6" height="13" />
      <rect x="16" y="4" width="4" height="16" />
    </BaseIcon>
  );
}

export function ProcessLaunchIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 20L20 4" />
      <path d="M12 4H20V12" />
      <path d="M4 12L12 20" />
    </BaseIcon>
  );
}

export function ProcessGrowIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 19L9 13L13 16L21 7" />
      <path d="M15 7H21V13" />
      <path d="M3 21H21" />
    </BaseIcon>
  );
}

/* --- Service icon lookup map --- */

export function ServiceIcon({
  name,
  ...props
}: IconProps & {
  name:
    | "ServiceMarketing"
    | "ServiceSocial"
    | "ServiceMetaAds"
    | "ServiceGoogleAds"
    | "ServiceSoftware"
    | "ServiceEditing";
}) {
  switch (name) {
    case "ServiceMarketing":
      return <ServiceMarketingIcon {...props} />;
    case "ServiceSocial":
      return <ServiceSocialIcon {...props} />;
    case "ServiceMetaAds":
      return <ServiceMetaAdsIcon {...props} />;
    case "ServiceGoogleAds":
      return <ServiceGoogleAdsIcon {...props} />;
    case "ServiceSoftware":
      return <ServiceSoftwareIcon {...props} />;
    case "ServiceEditing":
      return <ServiceEditingIcon {...props} />;
  }
}

/* --- Brand Geometric Datum Mark (tiny minimal architectural cut prism) --- */

export function JorvikaMark({ size = 16, className = "" }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon points="8,1 14,5 12,14 4,14 2,5" fill="#E8931A" />
      <polyline
        points="2,5 8,8 14,5"
        stroke="#0E0D0B"
        strokeWidth="1"
        fill="none"
      />
      <line x1="8" y1="8" x2="8" y2="14" stroke="#0E0D0B" strokeWidth="1" />
    </svg>
  );
}
