interface ShakchunniLogoProps {
  size?: number;
  className?: string;
}

/**
 * Centralized brand logo for Shakchunni Ai using the user's original cropped artwork
 * (cropped around the portrait so the @nobody.vibes28 watermark is completely removed).
 */
export function ShakchunniLogo({ size = 32, className = "" }: ShakchunniLogoProps) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 rounded-full overflow-hidden border border-[#d9d9d9] dark:border-[#3d3d3d] bg-[#f7f7f5] select-none ${className}`}
    >
      <img
        src="/assets/shakchunni-logo.png"
        alt="Shakchunni Ai"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        draggable={false}
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
}
