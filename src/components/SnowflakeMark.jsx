// The app's mark: a six-armed snowflake drawn with lines, in the brand blue.
export default function SnowflakeMark({ size = 28, className = '' }) {
  const arm = 'M0 -2V-44M0 -16L-10 -26M0 -16L10 -26M0 -30L-8 -38M0 -30L8 -38';
  return (
    <svg className={`snowflake-mark ${className}`} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d={arm} transform={`rotate(${a})`} />
        ))}
      </g>
    </svg>
  );
}
