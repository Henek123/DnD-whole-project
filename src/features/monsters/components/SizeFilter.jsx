export default function SizeFilter(props) {
  const sizesOfMonsters = [
    "Tiny",
    "Small",
    "Medium",
    "Large",
    "Huge",
    "Gargantuan",
  ];

  //mapping list of monster sizes
  const list = sizesOfMonsters.map((size) => (
    <span
      className={`wrapper${props.monsterSizes.includes(size.toLowerCase()) ? " active" : ""}`}
      key={size}
    >
      <label htmlFor={size}>{size}</label>
      <input
        id={size}
        name="size of monster"
        type="checkbox"
        onChange={handleChange}
        checked={props.monsterSizes.includes(size.toLowerCase())}
      />
    </span>
  ));

  function handleChange(event) {
    const size = event.target.id.toLowerCase();
    const checked = event.target.checked;
    props.setMonsterSizes((previous) =>
      checked ? [...previous, size] : previous.filter((item) => item !== size),
    );
  }

  return (
    <div className="size-filter">
      <p>Monster Size:</p>
      <div className="filter-size-buttons">{list}</div>
    </div>
  );
}
