export default function DeathSaves({ values, onFieldChange }) {
  return (
    <div className="death-saves border-square">
      {[
        {
          prefix: "success",
          className: "successes-container",
          label: "SUCCESSES",
        },
        {
          prefix: "failure",
          className: "failures-container",
          label: "FAILURES",
        },
      ].map(({ prefix, className, label }) => (
        <div className={`${className} flex-row-wrap`} key={prefix}>
          <p>{label}</p>
          {[1, 2, 3].map((number) => {
            const id = `${prefix}-${number}`;
            return (
              <input
                key={id}
                type="checkbox"
                className="death-throw"
                id={id}
                checked={Boolean(values[id])}
                onChange={onFieldChange}
              />
            );
          })}
        </div>
      ))}
      <p>DEATH SAVES</p>
    </div>
  );
}
