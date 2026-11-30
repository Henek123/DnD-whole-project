import { abilities, savingThrows, skills } from "../domain/characterSheet";

function AbilityScores({ values, onFieldChange, abilityBonuses }) {
  return (
    <div className="ability-score flex-col">
      {abilities.map(({ id, bonusId, label }) => (
        <div className="flex-col-nowrap" key={id}>
          <label htmlFor={id}>{label}</label>
          <p className="ability-bonus" id={bonusId}>{abilityBonuses[bonusId]}</p>
          <input type="number" id={id} className="ability" defaultValue={values[id] ?? ""} onChange={onFieldChange} />
        </div>
      ))}
    </div>
  );
}

function BonusList({ entries, kind, values, derived, onFieldChange, onBonusChange, onBonusBlur }) {
  const isSkill = kind === "skill";
  return (
    <div className={isSkill ? "skills" : "saving-throws flex-col"}>
      {entries.map(({ id, ability, label }) => {
        const stat = abilities.find((entry) => entry.id === ability);
        const bonusId = `${id}-bonus`;
        return (
          <div key={id}>
            <input type="checkbox" id={id} className={isSkill ? "skill" : "saves"} checked={Boolean(values[id])} onChange={onFieldChange} />
            <input type="number" id={bonusId} className={isSkill ? "skill-bonus" : "saves-bonus"} value={derived[bonusId] ?? ""} onChange={onBonusChange} onBlur={onBonusBlur} />
            <label htmlFor={id}>{label ?? stat.label}</label>
            {isSkill && <span className="grey"> ({stat.abbreviation})</span>}
          </div>
        );
      })}
      <p className="description">{isSkill ? "Skills" : "Saving Throws"}</p>
    </div>
  );
}

export default function AbilitiesColumn({ values, onFieldChange, onBonusChange, onBonusBlur, derived, abilityBonuses }) {
  const bonusListProps = { values, derived, onFieldChange, onBonusChange, onBonusBlur };
  return (
    <div className="first-column">
      <div className="flex-row-nowrap">
        <AbilityScores values={values} onFieldChange={onFieldChange} abilityBonuses={abilityBonuses} />
        <div className="skill-container">
          <div className="inspiration-container">
            <input type="number" id="inspiration" className="text-input" defaultValue={values.inspiration ?? ""} onChange={onFieldChange} />
            <label htmlFor="inspiration">Inspiration</label>
          </div>
          <div className="proficiency-container">
            <input type="number" id="proficiency" value={values.proficiency ?? ""} onChange={onFieldChange} />
            <label htmlFor="proficiency">Proficiency Bonus</label>
          </div>
          <BonusList entries={savingThrows} kind="save" {...bonusListProps} />
          <BonusList entries={skills} kind="skill" {...bonusListProps} />
        </div>
      </div>
      <div className="wis-passive flex-row-nowrap">
        <input type="text" id="passive-wis" value={derived.passiveWis} readOnly /><label htmlFor="passive-wis">PASSIVE WISDOM (PERCEPTION)</label>
      </div>
      <div className="other-proficiencies flex-col border-square">
        <textarea id="other-proficiencies" className="text-input" defaultValue={values["other-proficiencies"] ?? ""} onChange={onFieldChange}></textarea>
        <p>OTHER PROFICIENCIES &amp; LANGUAGES</p>
      </div>
    </div>
  );
}
