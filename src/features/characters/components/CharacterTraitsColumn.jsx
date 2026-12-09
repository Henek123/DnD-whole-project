import { useState } from "react";

export default function CharacterTraitsColumn({ values, onFieldChange }) {
  const [featsAndTraits, setFeatsAndTraits] = useState([[null, null]]);

  const featsAndTraitsList = featsAndTraits.map(([type, name], index) => (
    <FeatsAndTraits key={index} type={type} name={name} />
  ));

  function FeatsAndTraits({ type, name }) {
    return (
      <div className="feats-and-traits flex-row-nowrap">
        <select
          id="feats-and-traits-type"
          className="text-input feats-and-traits-type"
        >
          <option value="">Feat</option>
          <option value="">Trait</option>
        </select>
        <input
          type="text"
          id="feats-and-traits-type-name"
          className="text-input feats-and-traits-type-name"
          placeholder="Name"
        />
      </div>
    );
  }

  return (
    <div className="third-column flex-col">
      <div className="character flex-col">
        <div className="flex-col border-square">
          <textarea
            id="traits"
            className="text-input"
            defaultValue={values["traits"] ?? ""}
            onChange={onFieldChange}
          ></textarea>
          <p>PERSONALITY TRAITS</p>
        </div>
        <div className="flex-col border-square">
          <textarea
            id="ideals"
            className="text-input"
            defaultValue={values["ideals"] ?? ""}
            onChange={onFieldChange}
          ></textarea>
          <p>IDEALS</p>
        </div>
        <div className="flex-col border-square">
          <textarea
            id="bonds"
            className="text-input"
            defaultValue={values["bonds"] ?? ""}
            onChange={onFieldChange}
          ></textarea>
          <p>BONDS</p>
        </div>
        <div className="flex-col border-square">
          <textarea
            id="flaws"
            className="text-input"
            defaultValue={values["flaws"] ?? ""}
            onChange={onFieldChange}
          ></textarea>
          <p>FLAWS</p>
        </div>
      </div>
      <div className="features-container flex-col border-square">
        {featsAndTraitsList}
        <div className="other-proficiencies-buttons flex-row-nowrap">
          <button
            type="button"
            onClick={() => setFeatsAndTraits([...featsAndTraits, [null, null]])}
          >
            Add
          </button>
          <button
            type="button"
            onClick={() =>
              setFeatsAndTraits(
                featsAndTraits.length > 1
                  ? featsAndTraits.slice(0, -1)
                  : featsAndTraits,
              )
            }
          >
            Remove
          </button>
        </div>
        {/* <textarea id="features" className="text-input" defaultValue={values["features"] ?? ""} onChange={onFieldChange}></textarea> */}
        <p>FEATURES & TRAITS</p>
      </div>
    </div>
  );
}
