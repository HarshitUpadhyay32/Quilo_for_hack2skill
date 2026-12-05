import type { ReferenceStep } from '@shared/types';

interface SolutionTableProps {
  steps: readonly ReferenceStep[];
}

export default function SolutionTable({ steps }: SolutionTableProps) {
  return (
    <section className="card solution-table-wrap" aria-labelledby="solution-heading">
      <h2 id="solution-heading" className="problem-title">
        Worked Reference Trace
      </h2>
      <table className="solution-table">
        <caption>
          Binary search steps for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]
        </caption>
        <thead>
          <tr>
            <th scope="col">Iteration</th>
            <th scope="col">low</th>
            <th scope="col">high</th>
            <th scope="col">mid</th>
            <th scope="col">array[mid]</th>
            <th scope="col">Comparison</th>
            <th scope="col">Update</th>
          </tr>
        </thead>
        <tbody>
          {steps.map((step) => (
            <tr key={step.iteration}>
              <td>{step.iteration}</td>
              <td>{step.low}</td>
              <td>{step.high}</td>
              <td>{step.mid}</td>
              <td>{step.value}</td>
              <td>{step.comparison}</td>
              <td>{step.update}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
