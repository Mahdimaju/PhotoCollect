import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconFrameMark(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="18" height="18" />
      <rect x="7.5" y="7.5" width="9" height="9" />
    </BaseIcon>
  );
}

export function IconSun(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8" />
    </BaseIcon>
  );
}

export function IconMoon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z" />
    </BaseIcon>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3.5 7h17M3.5 12h17M3.5 17h12" />
    </BaseIcon>
  );
}

export function IconClose(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 5l14 14M19 5L5 19" />
    </BaseIcon>
  );
}

export function IconArrowLeft(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </BaseIcon>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </BaseIcon>
  );
}

export function IconArrowUp(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </BaseIcon>
  );
}

export function IconArrowDown(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </BaseIcon>
  );
}

export function IconUpload(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3" />
    </BaseIcon>
  );
}

export function IconDownload(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4v12M7 11l5 5 5-5M4 17v3h16v-3" />
    </BaseIcon>
  );
}

export function IconSearch(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20.5 20.5" />
    </BaseIcon>
  );
}

export function IconTrash(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 6h16M9 6V4h6v2M7 6v14h10V6M10 10v6M14 10v6" />
    </BaseIcon>
  );
}

export function IconEdit(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 20h4l11-11-4-4L4 16v4Z" />
    </BaseIcon>
  );
}

export function IconLock(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="5" y="11" width="14" height="9" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </BaseIcon>
  );
}

export function IconGlobe(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.3 3.7 5.3 3.7 8.5s-1.3 6.2-3.7 8.5c-2.4-2.3-3.7-5.3-3.7-8.5s1.3-6.2 3.7-8.5Z" />
    </BaseIcon>
  );
}

export function IconBookmark(props: IconProps & { filled?: boolean }) {
  const { filled = false, ...rest } = props;
  return (
    <BaseIcon {...rest}>
      <path
        d="M6 4h12v16l-6-4-6 4V4Z"
        fill={filled ? "currentColor" : "none"}
      />
    </BaseIcon>
  );
}

export function IconLayoutEditorial(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="4" width="18" height="7" />
      <rect x="3" y="14" width="10" height="6" />
      <rect x="16" y="14" width="5" height="6" />
    </BaseIcon>
  );
}

export function IconLayoutCorridor(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="5" width="7" height="14" />
      <rect x="13" y="5" width="8" height="14" />
    </BaseIcon>
  );
}

export function IconLayoutArchival(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="4" width="7.5" height="7" />
      <rect x="13.5" y="4" width="7.5" height="10" />
      <rect x="3" y="14" width="7.5" height="6" />
      <rect x="13.5" y="17" width="7.5" height="3" />
    </BaseIcon>
  );
}
