// The ten possible last digits, with the winning ones filled in.
export default function DigitStrip({ winning, label }) {
  const text = `${label}: wins on ${winning.length} of 10 digits (${winning.join(", ")})`;
  return (
    <figure className="strip">
      <div className="digits" role="img" aria-label={text}>
        {Array.from({ length: 10 }, (_, d) => (
          <span key={d} className={winning.includes(d) ? "digit win" : "digit"}>{d}</span>
        ))}
      </div>
      <figcaption>{label}: wins on {winning.length} of 10 digits</figcaption>
    </figure>
  );
}
