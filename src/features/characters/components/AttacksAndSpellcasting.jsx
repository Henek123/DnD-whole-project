export default function AttacksAndSpellcasting({ values, onFieldChange }) {
  return (
    <div className="weapons-spells flex-col border-square">
      <div className="weapon-desc flex-row-nowrap">
        <div className="grey">NAME</div>
        <div className="grey">ATTACK BONUS</div>
        <div className="grey">DAMAGE</div>
      </div>
      {[1, 2, 3].map((number) => (
        <div
          id={`weapon-${number}`}
          className="weapon flex-row-nowrap"
          key={number}
        >
          {["name", "attack", "dmg"].map((field) => {
            const id = `wpn-${field}-${number}`;
            return (
              <input
                key={id}
                type="text"
                className="text-input"
                id={id}
                defaultValue={values[id] ?? ""}
                onChange={onFieldChange}
              />
            );
          })}
        </div>
      ))}
      <textarea
        id="other-weapons"
        className="text-input"
        defaultValue={values["other-weapons"] ?? ""}
        onChange={onFieldChange}
      ></textarea>
      <p>ATTACKS &amp; SPELLCASTING</p>
    </div>
  );
}
