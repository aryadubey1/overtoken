import type { Report } from "@/lib/engine";
import { usd } from "@/lib/format";
import { LEVERS } from "@/lib/labels";

interface Row {
  label: string;
  /** Where the bar starts and how long it is, in dollars. */
  start: number;
  length: number;
  saving: boolean;
}

/** The bill before, what each lever takes off it, and the bill after. */
export function SavingsChart({ report }: { report: Report }) {
  const { currentMonthly, optimisedMonthly, levers } = report;
  const rows: Row[] = [{ label: "You pay now", start: 0, length: currentMonthly, saving: false }];
  let left = currentMonthly;
  for (const { key, label } of LEVERS) {
    left -= levers[key];
    rows.push({ label, start: left, length: levers[key], saving: true });
  }
  rows.push({ label: "You could pay", start: 0, length: optimisedMonthly, saving: false });
  const share = (amount: number) => `${(amount / currentMonthly) * 100}%`;

  return (
    <div>
      <h2 className="mb-3 text-2xl font-bold">Where the saving comes from</h2>
      <table className="w-full border-collapse">
        <caption className="sr-only">Dollars a month before, per change, and after</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Step</th>
            <th scope="col">Bar</th>
            <th scope="col">Dollars a month</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, start, length, saving }) => {
            const amount = `${saving && length >= 0.005 ? "−" : ""}${usd(length)}`;
            return (
              <tr key={label} className="odd:bg-bar" title={`${label}: ${amount} a month`}>
                <th scope="row" className="w-32 py-2.5 pl-3 text-left font-semibold sm:w-44">
                  {label}
                </th>
                <td className="px-2 py-2.5">
                  <div className="h-5" aria-hidden="true">
                    <div
                      className={`h-full rounded-r ${saving ? "bg-save" : "bg-ink"}`}
                      style={{
                        marginLeft: share(start),
                        width: share(length),
                        minWidth: length >= 0.005 ? 2 : 0,
                      }}
                    />
                  </div>
                </td>
                <td className="w-24 py-2.5 pr-3 text-right font-mono tabular-nums sm:w-28">
                  {amount}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-soft">US dollars a month.</p>
    </div>
  );
}
