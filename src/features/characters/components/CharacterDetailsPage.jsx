import "../styles/character-details.css";

export default function CharacterDetailsPage({ values, onFieldChange }) {
  return (
    <section className="second-page">
      <div className="page-heading">
        <h2>Character details</h2>
        <p>Your appearance, backstory, and adventures.</p>
      </div>
      <div className="second-page-info flex-row-nowrap">
        <div className="second-page-name flex-col-rev-nowrap">
          <label htmlFor="name">Character name</label>
          <input
            type="text"
            id="name"
            className="text-input"
            defaultValue={values["name"] ?? ""}
            onChange={onFieldChange}
          />
        </div>
        <div className="appearance flex-row-wrap">
          <div className="flex-col-rev-nowrap">
            <label htmlFor="age">Age</label>
            <input
              type="number"
              id="age"
              className="text-input"
              defaultValue={values["age"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="height">Height</label>
            <input
              type="text"
              id="height"
              className="text-input"
              defaultValue={values["height"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="weight">Weight</label>
            <input
              type="text"
              id="weight"
              className="text-input"
              defaultValue={values["weight"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="eyes">Eyes</label>
            <input
              type="text"
              id="eyes"
              className="text-input"
              defaultValue={values["eyes"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="skin">Skin</label>
            <input
              type="text"
              id="skin"
              className="text-input"
              defaultValue={values["skin"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
          <div className="flex-col-rev-nowrap">
            <label htmlFor="hair">Hair</label>
            <input
              type="text"
              id="hair"
              className="text-input"
              defaultValue={values["hair"] ?? ""}
              onChange={onFieldChange}
            />
          </div>
        </div>
      </div>
      <div className="container">
        <div className="fourth-column">
          <div className="char-appearance flex-col border-square">
            <textarea
              id="apperance-char"
              className="text-input"
              defaultValue={values["apperance-char"] ?? ""}
              onChange={onFieldChange}
            ></textarea>
            <p>Character Appearance</p>
          </div>
          <div className="char-backstory flex-col border-square">
            <textarea
              id="backstory-char"
              className="text-input"
              defaultValue={values["backstory-char"] ?? ""}
              onChange={onFieldChange}
            ></textarea>
            <p>Character Backstory</p>
          </div>
        </div>
        <div className="fifth-column">
          <div className="allies flex-row-wrap border-square">
            <textarea
              id="allies-input"
              className="input-border"
              defaultValue={values["allies-input"] ?? ""}
              onChange={onFieldChange}
            ></textarea>
            <div className="organization">
              <label htmlFor="org-name" className="grey">
                NAME
              </label>
              <input
                type="text"
                id="org-name"
                className="input-border text-input"
                defaultValue={values["org-name"] ?? ""}
                onChange={onFieldChange}
              />
              <textarea
                id="org-desc"
                className="input-border text-input"
                defaultValue={values["org-desc"] ?? ""}
                onChange={onFieldChange}
              ></textarea>
            </div>
            <p>Allies & Organizations</p>
          </div>
          <div className="additional-features border-square">
            <textarea
              id="add-features"
              className="input-border text-input"
              defaultValue={values["add-features"] ?? ""}
              onChange={onFieldChange}
            ></textarea>
            <p>Additional Features & Traits</p>
          </div>
          <div className="treasure border-square">
            <textarea
              id="treasure"
              className="input-border text-input"
              defaultValue={values["treasure"] ?? ""}
              onChange={onFieldChange}
            ></textarea>
            <p>Treasure</p>
          </div>
        </div>
      </div>
      <div className="character-notes flex-col border-square">
        <textarea
          id="character-notes"
          className="text-input"
          defaultValue={values["character-notes"] ?? ""}
          onChange={onFieldChange}
        ></textarea>
        <label htmlFor="character-notes">Notes</label>
      </div>
    </section>
  );
}
