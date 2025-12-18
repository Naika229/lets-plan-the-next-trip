interface PuertoRicoFlagProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: { width: 24, height: 16 },
  md: { width: 36, height: 24 },
  lg: { width: 48, height: 32 },
};

export function PuertoRicoFlag({ className = "", size = "md" }: PuertoRicoFlagProps) {
  const { width, height } = sizes[size];
  
  return (
    <svg
      viewBox="0 0 900 600"
      width={width}
      height={height}
      className={className}
      aria-label="Puerto Rico Flag"
      role="img"
    >
      <rect fill="#DC143C" width="900" height="600" />
      <rect fill="#FFFFFF" y="120" width="900" height="120" />
      <rect fill="#FFFFFF" y="360" width="900" height="120" />
      <polygon fill="#0039A6" points="0,0 500,300 0,600" />
      <polygon 
        fill="#FFFFFF" 
        points="180,300 205,250 250,250 215,220 228,170 180,200 132,170 145,220 110,250 155,250"
      />
    </svg>
  );
}
