import "../styles/spellcasting.css";

const spellCounts = [12, 13, 13, 13, 9, 9, 9, 7, 7];
const cantripCount = 8;

function Cantrips({ values, onFieldChange }) {
  return (
    <div className="cantrips border-grey">
      <div className="flex-row-nowrap">
        <div className="spell-level">
          <p>0</p>
        </div>
        <div className="cantrips-border">
          <p>Cantrips</p>
        </div>
      </div>
      {Array.from({ length: cantripCount }, (_, index) => (
        <div className="flex-row-nowrap center" key={index}>
          <input
            type="text"
            id={`cantrip-${index}`}
            className="cantrip"
            aria-label={`Cantrip ${index + 1}`}
            defaultValue={values[`cantrip-${index}`] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      ))}
    </div>
  );
}

function SpellEntries({ level, count, values, onFieldChange }) {
  return Array.from({ length: count }, (_, index) => {
    const spellId = `spell-lvl-${level}-${index}`;
    const preparedId = `prepared-${level}-${index}`;
    return (
      <div className="flex-row-nowrap full-width center" key={spellId}>
        <input
          type="checkbox"
          id={preparedId}
          className={`prepared-${level}`}
          aria-label={`Level ${level} spell ${index + 1} prepared`}
          checked={Boolean(values[preparedId])}
          onChange={onFieldChange}
        />
        <input
          type="text"
          id={spellId}
          className={`spell-lvl-${level} full-width`}
          aria-label={`Level ${level} spell ${index + 1}`}
          defaultValue={values[spellId] ?? ""}
          onChange={onFieldChange}
        />
      </div>
    );
  });
}

function SpellCircle({ level, values, onFieldChange }) {
  return (
    <div className={`circle-${level} flex-col-nowrap border-grey`}>
      <div className="slot-labels full-width">
        <div className="spell-level-desc">
          <p className="grey">Level</p>
        </div>
        <div className="total-slots-desc">
          <p className="grey">Slots Total</p>
        </div>
        <div className="expended-slots-desc">
          <p className="grey">Slots Expended</p>
        </div>
      </div>
      <div className="flex-row-nowrap circle-detail">
        <div className="spell-level">
          <p>{level}</p>
        </div>
        <div className="total-slots">
          <input
            type="number"
            id={`slots-total-${level}`}
            className="slots-total"
            aria-label={`Level ${level} slots total`}
            defaultValue={values[`slots-total-${level}`] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="expended-slots">
          <input
            type="number"
            id={`slots-expended-${level}`}
            className="slots-expended"
            aria-label={`Level ${level} slots expended`}
            defaultValue={values[`slots-expended-${level}`] ?? ""}
            onChange={onFieldChange}
          />
        </div>
      </div>
      <SpellEntries
        level={level}
        count={spellCounts[level - 1]}
        values={values}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}

export default function SpellcastingPage({ values, onFieldChange }) {
  return (
    <section className="third-page">
      <div className="page-heading">
        <h2>Spellcasting</h2>
        <p>Keep track of your spells and spell slots.</p>
      </div>
      <div className="spellcasting flex-row-nowrap">
        <div className="flex-col-rev-nowrap spell-class border-square">
          <label htmlFor="class-spellcasting">Spellcasting Class</label>
          <input
            type="text"
            id="class-spellcasting"
            className="input-border text-input"
            defaultValue={values["class-spellcasting"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="spellcasting-details flex-row-nowrap border-square">
          <div className="flex-col-rev-nowrap">
            <label htmlFor="spellcasting-ability">Spellcasting Ability</label>
            <input
              type="text"
              id="spellcasting-ability"
              className="input-border text-input"
              defaultValue={values["spellcasting-ability"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="spell-save">Spell Save DC</label>
            <input
              type="text"
              id="spell-save"
              className="input-border text-input"
              defaultValue={values["spell-save"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="spell-attack-bonus">Spell Attack Bonus</label>
            <input
              type="text"
              id="spell-attack-bonus"
              className="input-border text-input"
              defaultValue={values["spell-attack-bonus"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
        </div>
      </div>
      <div className="container flex-row-nowrap">
        <div className="sixth-column flex-col-nowrap">
          <Cantrips values={values} onFieldChange={onFieldChange} />
          <SpellCircle
            level={1}
            values={values}
            onFieldChange={onFieldChange}
          />
          <SpellCircle
            level={2}
            values={values}
            onFieldChange={onFieldChange}
          />
        </div>
        <div className="seventh-column flex-col-nowrap">
          {[3, 4, 5].map((level) => (
            <SpellCircle
              key={level}
              level={level}
              values={values}
              onFieldChange={onFieldChange}
            />
          ))}
        </div>
        <div className="eighth-column flex-col-nowrap">
          {[6, 7, 8, 9].map((level) => (
            <SpellCircle
              key={level}
              level={level}
              values={values}
              onFieldChange={onFieldChange}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
