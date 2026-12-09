export default function TypeFilter(props) {
  const typesOfMonsters = [
    "Aberration",
    "Beast",
    "Celestial",
    "Construct",
    "Dragon",
    "Elemental",
    "Fey",
    "Fiend",
    "Giant",
    "Humanoid",
    "Monstrosity",
    "Ooze",
    "Plant",
    "Undead",
  ];

  //mapping list of monster types
  const list = typesOfMonsters.map((type) => (
    <span
      className={`wrapper${props.monsterTypes.includes(type.toLowerCase()) ? " active" : ""}`}
      key={type}
    >
      <label htmlFor={type}>{type}</label>
      <input
        id={type}
        name="type of monster"
        type="checkbox"
        onChange={handleChange}
        checked={props.monsterTypes.includes(type.toLowerCase())}
      />
    </span>
  ));

  function handleChange(event) {
    const type = event.target.id.toLowerCase();
    const checked = event.target.checked;
    props.setMonsterTypes((previous) =>
      checked ? [...previous, type] : previous.filter((item) => item !== type),
    );
  }

  return (
    <div className="type-filter">
      <p>Monster Type:</p>
      <div className="filter-type-buttons">{list}</div>
    </div>
  );
}
