import { FlatRosette } from "./flat-rosette";

const rows = [
  ["Bank A", "₹4.2 lakh"],
  ["Bank B", "₹3.8 lakh"],
  ["Bank C", "₹2.6 lakh"],
];

/** Homepage picture of the idea: three hidden amounts go in, one answer comes out. */
export function SplitDeposits() {
  return (
    <figure className="split" role="img" aria-label="Three banks each hold a deposit under the ten lakh limit. Together they learn one thing: the total has reached the limit.">
      <ul>
        {rows.map(([bank, amount]) => (
          <li key={bank}>
            <span>{bank}</span>
            <b>{amount}</b>
            <em>Under the limit</em>
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden>
        {[50, 150, 250].map((y) => (
          <path key={y} d={`M0 ${y}C55 ${y} 45 126 100 126`} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="split-answer">
        <div className="sealed-seal">
          <FlatRosette petals={9} />
          <b>Yes</b>
        </div>
        <span>₹10 lakh reached together?</span>
      </div>
    </figure>
  );
}
