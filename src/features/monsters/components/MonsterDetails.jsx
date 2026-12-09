import { capitalizeFirstLetter, getSpeed } from "./monsterFormatting";

function getArmorDescription(arr) {
  return arr.map((element) => element.name.toLowerCase()).join(", ");
}

function getAbilityModifier(value) {
  const modifier = Math.floor((Number(value) - 10) / 2);
  return modifier > -1 ? `+${modifier}` : modifier;
}

function getSavingThrows(arr) {
  return arr
    .filter((element) => element.proficiency.index.includes("saving"))
    .map(
      (element) =>
        `${element.proficiency.name.split(" ")[2]} +${element.value}`,
    )
    .join(", ");
}

function getSkills(arr) {
  return arr
    .filter((element) => element.proficiency.index.includes("skill"))
    .map((element) => {
      const name = element.proficiency.name.split(" ");
      name.shift();
      return `${name.join(" ")} +${element.value}`;
    })
    .join(", ");
}

function getDamageStatus(arr) {
  return arr.map((element) => capitalizeFirstLetter(element)).join(", ");
}

function getConditionImmunities(arr) {
  return arr.map((element) => element.name).join(", ");
}

function getSenses(obj) {
  return Object.keys(obj)
    .map(
      (element) =>
        `${element.split("_").map(capitalizeFirstLetter).join(" ")} ${obj[element]}`,
    )
    .join(", ");
}

function getSpecialAbilities(arr) {
  return arr.map((element) => (
    <p className="pre-wrap" key={element.name}>
      <span className="property">
        {element.name}:{" "}
        {element.usage && `(${element.usage.times} ${element.usage.type})`}
      </span>
      {element.desc}
    </p>
  ));
}

function getActions(arr) {
  return arr.map((element) => (
    <p className="pre-wrap" key={element.name}>
      <span className="property">{element.name}: </span>
      {element.desc}
    </p>
  ));
}

export default function MonsterDetails({ monster }) {
  return (
    <div className="monster-details">
      <div className="monster-basic-stats">
        <p>
          <span className="property">Armor Class: </span>
          {monster.armor_class[0].value}
          {monster.armor_class[0].type === "natural"
            ? " (natural)"
            : monster.armor_class[0].type === "dex"
              ? ""
              : monster.armor_class[0].desc
                ? ` (${monster.armor_class[0].desc})`
                : ` (${getArmorDescription(monster.armor_class[0].armor)})`}
        </p>
        <p>
          <span className="property">Hit Points: </span>
          {monster.hit_points} ({monster.hit_points_roll})
        </p>
        <p>
          <span className="property">Speed: </span>
          {getSpeed(monster.speed)}
        </p>
        <hr />
        <div className="stats">
          <div>
            <p className="property">STR</p>
            <p>{`${monster.strength} (${getAbilityModifier(monster.strength)})`}</p>
          </div>
          <div>
            <p className="property">DEX</p>
            <p>{`${monster.dexterity} (${getAbilityModifier(monster.dexterity)})`}</p>
          </div>
          <div>
            <p className="property">CON</p>
            <p>{`${monster.constitution} (${getAbilityModifier(monster.constitution)})`}</p>
          </div>
          <div>
            <p className="property">INT</p>
            <p>{`${monster.intelligence} (${getAbilityModifier(monster.intelligence)})`}</p>
          </div>
          <div>
            <p className="property">WIS</p>
            <p>{`${monster.wisdom} (${getAbilityModifier(monster.wisdom)})`}</p>
          </div>
          <div>
            <p className="property">CHA</p>
            <p>{`${monster.charisma} (${getAbilityModifier(monster.charisma)})`}</p>
          </div>
        </div>
        <hr />
        {getSavingThrows(monster.proficiencies) && (
          <p>
            <span className="property">Saving Throws: </span>
            {getSavingThrows(monster.proficiencies)}
          </p>
        )}
        {getSkills(monster.proficiencies) && (
          <p>
            <span className="property">Skills: </span>
            {getSkills(monster.proficiencies)}
          </p>
        )}
        {monster.damage_vulnerabilities.length !== 0 && (
          <p>
            <span className="property">Damage Vulnerabilities: </span>
            {getDamageStatus(monster.damage_vulnerabilities)}
          </p>
        )}
        {monster.damage_resistances.length !== 0 && (
          <p>
            <span className="property">Damage Resistances: </span>
            {getDamageStatus(monster.damage_resistances)}
          </p>
        )}
        {monster.damage_immunities.length !== 0 && (
          <p>
            <span className="property">Damage Immunities: </span>
            {getDamageStatus(monster.damage_immunities)}
          </p>
        )}
        {monster.condition_immunities.length !== 0 && (
          <p>
            <span className="property">Condition Immunities: </span>
            {getConditionImmunities(monster.condition_immunities)}
          </p>
        )}
        <p>
          <span className="property">Senses: </span>
          {getSenses(monster.senses)}
        </p>
        {monster.languages && (
          <p>
            <span className="property">Languages: </span>
            {monster.languages}
          </p>
        )}
        <p>
          <span className="property">Challenge: </span>
          {`${monster.challenge_rating} (${monster.xp} XP)`}
        </p>
        {monster.special_abilities.length !== 0 && <hr />}
        {getSpecialAbilities(monster.special_abilities)}
      </div>
      {monster.actions.length !== 0 && (
        <div className="monster-actions">
          <h2>Actions</h2>
          <hr />
          {getActions(monster.actions)}
        </div>
      )}
      {monster.legendary_actions.length !== 0 && (
        <div className="monster-legendary-actions">
          <h2>Legendary Actions</h2>
          <hr />
          <p>
            The {`${monster.name}`} can take 3 legendary actions, choosing from
            the options below. Only one legendary action option can be used at a
            time and only at the end of another creature`s turn. The{" "}
            {`${monster.name}`} regains spent legendary actions at the start of
            its turn.
          </p>
          {getActions(monster.legendary_actions)}
        </div>
      )}
    </div>
  );
}
