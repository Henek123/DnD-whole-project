export default function CharacterHeader({ values, onFieldChange }) {
  return (
    <div className="char-info flex-row-nowrap">
      <div className="name">
        <div className="flex-col-rev-nowrap">
          <label htmlFor="char-name">Character Name</label>
          <input
            type="text"
            id="char-name"
            className="text-input"
            defaultValue={values["char-name"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      </div>
      <div className="char-details flex-row-wrap">
        <div className="flex-col-rev-nowrap">
          <label htmlFor="class">Class & Level</label>
          <input
            type="text"
            id="class"
            className="text-input"
            defaultValue={values["class"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap">
          <label htmlFor="background">Background</label>
          <input
            type="text"
            id="background"
            className="text-input"
            defaultValue={values["background"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap">
          <label htmlFor="player-name">Player Name</label>
          <input
            type="text"
            id="player-name"
            className="text-input"
            defaultValue={values["player-name"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap">
          <label htmlFor="race">Race</label>
          <input
            type="text"
            id="race"
            className="text-input"
            defaultValue={values["race"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap">
          <label htmlFor="aligment">Alignment</label>
          <input
            type="text"
            id="aligment"
            className="text-input"
            defaultValue={values["aligment"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="flex-col-rev-nowrap">
          <label htmlFor="exp">EXP</label>
          <input
            type="number"
            id="exp"
            className="text-input"
            defaultValue={values["exp"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      </div>
    </div>
  );
}
