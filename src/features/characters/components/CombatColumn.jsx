import AttacksAndSpellcasting from "./AttacksAndSpellcasting";
import DeathSaves from "./DeathSaves";
import Equipment from "./Equipment";

export default function CombatColumn({ values, onFieldChange }) {
  return (
    <div className="second-column flex-row-wrap">
      <div className="flex-col-rev-nowrap border-triangle armor-class">
        <label htmlFor="armor-class">
          Armor <br />
          Class
        </label>
        <input
          type="text"
          id="armor-class"
          className="text-input"
          defaultValue={values["armor-class"] ?? ""}
          onChange={onFieldChange}
        />
      </div>
      <div className="flex-col-rev-nowrap one-third border-square initiative">
        <label htmlFor="initiative">Initiative</label>
        <input
          type="text"
          id="initiative"
          className="text-input"
          defaultValue={values.initiative ?? ""}
          onChange={onFieldChange}
        />
      </div>
      <div className="flex-col-rev-nowrap one-third border-square speed">
        <label htmlFor="speed">Speed</label>
        <input
          type="text"
          id="speed"
          className="text-input"
          defaultValue={values.speed ?? ""}
          onChange={onFieldChange}
        />
      </div>
      <div className="hp-max">
        <div className="hp-maximum">
          <label className="grey" htmlFor="max-hp">
            Hit Point Max
          </label>
          <input
            type="number"
            id="max-hp"
            className="text-input"
            defaultValue={values["max-hp"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap hp-current">
          <label htmlFor="current-hp">Current Hit Points</label>
          <input
            type="number"
            id="current-hp"
            className="text-input"
            defaultValue={values["current-hp"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      </div>
      <div className="flex-col-rev-nowrap" id="hp-temp">
        <label htmlFor="temp-hp">Temporary Hit Points</label>
        <input
          type="text"
          id="temp-hp"
          className="text-input"
          defaultValue={values["temp-hp"] ?? ""}
          onChange={onFieldChange}
        />
      </div>
      <div className="border-square hit-dice">
        <div className="hp-dice-total flex-row-nowrap">
          <label htmlFor="total-dice" className="grey">
            Total
          </label>
          <input
            type="number"
            id="total-dice"
            className="text-input"
            defaultValue={values["total-dice"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap hp-dice">
          <label htmlFor="dice-hp">Hit Dice</label>
          <input
            type="text"
            id="dice-hp"
            className="text-input"
            defaultValue={values["dice-hp"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      </div>
      <DeathSaves values={values} onFieldChange={onFieldChange} />
      <AttacksAndSpellcasting values={values} onFieldChange={onFieldChange} />
      <Equipment values={values} onFieldChange={onFieldChange} />
    </div>
  );
}
