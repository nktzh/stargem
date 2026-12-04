const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

function DigitStrip({ digit }: { digit: number }) {
  return (
    <span className="sg-roll">
      <span className="sg-roll__strip" style={{ transform: `translateY(${-digit * 10}%)` }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </span>
    </span>
  );
}

export function RollingNumber({ value, className = "" }: { value: string; className?: string }) {
  const chars = Array.from(value);
  return (
    <span className={className}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {chars.map((ch, i) => {
          const fromRight = chars.length - 1 - i;
          const digit = DIGITS.indexOf(ch);
          return digit === -1 ? (
            <span key={`c${fromRight}${ch}`}>{ch}</span>
          ) : (
            <DigitStrip key={`d${fromRight}`} digit={digit} />
          );
        })}
      </span>
    </span>
  );
}
