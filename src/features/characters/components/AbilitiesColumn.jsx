import { abilities, savingThrows, skills } from "../domain/characterSheet";
import { useState } from "react";

function handleAbilityChange(event, onFieldChange, min, max) {
  const { value } = event.target;
  if (/^-?\d+$/.test(value)) {
    const number = Number(value);
    if (number < min) event.target.value = String(min);
    else if (number > max) event.target.value = String(max);
  } else {
    event.target.value = "null";
  }
  onFieldChange(event);
}

function AbilityScores({ values, onFieldChange, abilityBonuses }) {
  return (
    <div className="ability-score flex-col">
      {abilities.map(({ id, bonusId, label }) => (
        <div className="flex-col-nowrap" key={id}>
          <label htmlFor={id}>{label}</label>
          <p className="ability-bonus" id={bonusId}>
            {abilityBonuses[bonusId]}
          </p>
          <input
            type="number"
            id={id}
            className="ability"
            min="0"
            max="99"
            defaultValue={values[id] ?? ""}
            onChange={(event) =>
              handleAbilityChange(event, onFieldChange, 0, 99)
            }
          />
        </div>
      ))}
    </div>
  );
}

function BonusList({
  entries,
  kind,
  values,
  derived,
  onFieldChange,
  onBonusChange,
  onBonusBlur,
}) {
  const isSkill = kind === "skill";
  return (
    <div className={isSkill ? "skills" : "saving-throws flex-col"}>
      {entries.map(({ id, ability, label }) => {
        const stat = abilities.find((entry) => entry.id === ability);
        const bonusId = `${id}-bonus`;
        return (
          <div key={id}>
            <input
              type="checkbox"
              id={id}
              className={isSkill ? "skill" : "saves"}
              checked={Boolean(values[id])}
              onChange={onFieldChange}
            />
            <input
              disabled={true}
              type="number"
              id={bonusId}
              className={isSkill ? "skill-bonus" : "saves-bonus"}
              value={derived[bonusId] ?? ""}
              onChange={onBonusChange}
              onBlur={onBonusBlur}
            />
            <label htmlFor={id}>{label ?? stat.label}</label>
            {isSkill && <span className="grey"> ({stat.abbreviation})</span>}
          </div>
        );
      })}
      <p className="description">{isSkill ? "Skills" : "Saving Throws"}</p>
    </div>
  );
}

function OtherProficiencies({ type, name }) {
  return (
    <div className="other-proficiencies flex-row-nowrap">
      <input
        type="text"
        id="other-proficiencies-type"
        className="text-input other-proficiencies-type"
        placeholder="Type"
      />
      <input
        type="text"
        id="other-proficiencies-type-name"
        className="text-input other-proficiencies-type-name"
        placeholder="Name"
      />
    </div>
  );
}

export default function AbilitiesColumn({
  values,
  onFieldChange,
  onBonusChange,
  onBonusBlur,
  derived,
  abilityBonuses,
}) {
  const bonusListProps = {
    values,
    derived,
    onFieldChange,
    onBonusChange,
    onBonusBlur,
  };
  const [otherProficiencies, setOtherProficiencies] = useState([[null, null]]);

  const otherProficienciesList = otherProficiencies.map(
    ([type, name], index) => (
      <OtherProficiencies key={index} type={type} name={name} />
    ),
  );

  return (
    <div className="first-column">
      <div className="flex-row-nowrap">
        <AbilityScores
          values={values}
          onFieldChange={(event) =>
            handleAbilityChange(event, onFieldChange, 0, 99)
          }
          abilityBonuses={abilityBonuses}
        />
        <div className="skill-container">
          <div className="inspiration-container">
            <input
              type="number"
              id="inspiration"
              className="text-input"
              min="0"
              max="99"
              defaultValue={values.inspiration ?? ""}
              onChange={(event) =>
                handleAbilityChange(event, onFieldChange, 0, 99)
              }
            />
            <label htmlFor="inspiration">Inspiration</label>
          </div>
          <div className="proficiency-container">
            <input
              type="number"
              id="proficiency"
              min="0"
              max="99"
              value={values.proficiency ?? ""}
              onChange={(event) =>
                handleAbilityChange(event, onFieldChange, 0, 99)
              }
            />
            <label htmlFor="proficiency">Proficiency Bonus</label>
          </div>
          <BonusList entries={savingThrows} kind="save" {...bonusListProps} />
          <BonusList entries={skills} kind="skill" {...bonusListProps} />
        </div>
      </div>
      <div className="wis-passive flex-row-nowrap">
        <input
          type="text"
          id="passive-wis"
          value={derived.passiveWis}
          readOnly
        />
        <label htmlFor="passive-wis">PASSIVE WISDOM (PERCEPTION)</label>
      </div>
      <div className="other-proficiencies-container flex-col border-square">
        {otherProficienciesList}
        {/* <textarea id="other-proficiencies" className="text-input" defaultValue={values["other-proficiencies"] ?? ""} onChange={onFieldChange}></textarea> */}
        <div className="other-proficiencies-buttons flex-row-nowrap">
          <button
            type="button"
            onClick={() =>
              setOtherProficiencies([...otherProficiencies, [null, null]])
            }
          >
            Add
          </button>
          <button
            type="button"
            onClick={() =>
              setOtherProficiencies(
                otherProficiencies.length > 1
                  ? otherProficiencies.slice(0, -1)
                  : otherProficiencies,
              )
            }
          >
            Remove
          </button>
        </div>
        <p>OTHER PROFICIENCIES &amp; LANGUAGES</p>
      </div>
    </div>
  );
}
