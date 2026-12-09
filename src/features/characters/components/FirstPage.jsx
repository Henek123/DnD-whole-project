import CharacterHeader from "./CharacterHeader";
import AbilitiesColumn from "./AbilitiesColumn";
import CombatColumn from "./CombatColumn";
import CharacterTraitsColumn from "./CharacterTraitsColumn";
import "../styles/character.css";

export default function FirstPage({
  values,
  onFieldChange,
  onBonusChange,
  onBonusBlur,
  derived,
  abilityBonuses,
}) {
  return (
    <section className="first-page">
      <div className="page-heading">
        <h2>Character</h2>
        <p>Your abilities, combat stats, and character traits.</p>
      </div>
      <CharacterHeader values={values} onFieldChange={onFieldChange} />
      <div className="container main-stats">
        <AbilitiesColumn
          values={values}
          onFieldChange={onFieldChange}
          onBonusChange={onBonusChange}
          onBonusBlur={onBonusBlur}
          derived={derived}
          abilityBonuses={abilityBonuses}
        />
        <CombatColumn values={values} onFieldChange={onFieldChange} />
        <CharacterTraitsColumn values={values} onFieldChange={onFieldChange} />
      </div>
    </section>
  );
}
