/** 2D rosette for the logo, the specimen document and the no-WebGL fallback. */
export function FlatRosette({
  petals = 12,
  className,
}: {
  petals?: number;
  className?: string;
}) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="0.7">
        {Array.from({ length: petals }, (_, i) => (
          <ellipse key={i} rx="47" ry="29" transform={`rotate(${(i * 180) / petals})`} />
        ))}
      </g>
    </svg>
  );
}
