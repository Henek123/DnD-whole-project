import React from "react";
import { UnmountClosed } from "react-collapse";
import { ChevronDown } from "lucide-react";
import MonsterDetails from "./MonsterDetails";
import { capitalizeFirstLetter, getSpeed } from "./monsterFormatting";
import "./styles/MonsterCard.css";

export default function MonsterCard({ monster }) {
  const [isVisible, setIsVisible] = React.useState(false);
  const detailsId = React.useId();

  return (
    <div className="monster-card">
      <div className="monster-card-header">
        <h2>{monster.name}</h2>
        <button
          type="button"
          className="expander"
          aria-expanded={isVisible}
          aria-controls={detailsId}
          aria-label={`${isVisible ? "Hide" : "Show"} ${monster.name} details`}
          onClick={() => setIsVisible((previous) => !previous)}
        >
          <ChevronDown
            className={isVisible ? "chevron expanded" : "chevron"}
            aria-hidden="true"
          />
        </button>
      </div>
      <div className="monster-tags">
        <span className="tag">{capitalizeFirstLetter(monster.size)}</span>
        <span className="tag">{capitalizeFirstLetter(monster.type)}</span>
        <span className="tag">CR {monster.challenge_rating}</span>
        {monster.subtype && (
          <span className="tag">{capitalizeFirstLetter(monster.subtype)}</span>
        )}
        <span className="tag">{capitalizeFirstLetter(monster.alignment)}</span>
      </div>
      <hr className="monster-card-divider" />
      <div className="monster-card-summary">
        <p>
          <b>Armor Class:</b>
          <br />
          {monster.armor_class[0].value}
        </p>
        <p>
          <b>Hit Points:</b>
          <br />
          {monster.hit_points}
        </p>
        <p>
          <b>Speed:</b>
          <br />
          {getSpeed(monster.speed)}
        </p>
      </div>
      <div id={detailsId}>
        <UnmountClosed isOpened={isVisible}>
          <MonsterDetails monster={monster} />
        </UnmountClosed>
      </div>
    </div>
  );
}
