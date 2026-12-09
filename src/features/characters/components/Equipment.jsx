export default function Equipment({ values, onFieldChange }) {
  return (
    <div className="equipment-money flex-row-wrap border-square">
      <div className="money flex-col">
        {["cp", "sp", "ep", "gp", "pp"].map((id) => (
          <div key={id}>
            <label htmlFor={id}>{id.toUpperCase()}</label>
            <input
              type="number"
              id={id}
              className="text-input"
              defaultValue={values[id] ?? ""}
              onChange={onFieldChange}
            />
          </div>
        ))}
      </div>
      <textarea
        id="equipment"
        className="text-input"
        defaultValue={values.equipment ?? ""}
        onChange={onFieldChange}
      ></textarea>
      <p>EQUIPMENT</p>
    </div>
  );
}
