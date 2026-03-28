import Image from "next/image";

type LogoProps = {
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  iconOnly?: boolean;
};

export default function Logo({
  width = 220,
  height = 90,
  priority = true,
  className = "",
  iconOnly = false,
}: LogoProps) {
  const src = iconOnly ? "/images/zinfinite-logo-icon.png" : "/images/zinfinite-logo.png";
  return (
    <Image
      src={src}
      alt="Zinfinite Logistics LLC"
      width={iconOnly ? Math.min(width, height) : width}
      height={iconOnly ? Math.min(width, height) : height}
      priority={priority}
      className={className || "object-contain h-auto w-auto"}
    />
  );
}
