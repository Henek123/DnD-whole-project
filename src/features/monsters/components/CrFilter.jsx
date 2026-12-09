export default function CrFilter({ crLimits, setCrLimits }) {
  function handleChange(event) {
    const { name, value } = event.target;
    setCrLimits((previous) => ({ ...previous, [name]: Number(value) }));
  }

  return (
    <div className="cr-filter">
      <p>Challenge Rating:</p>
      <div className="cr-slider">
        <label htmlFor="currentLowerLimit">
          From: {crLimits.currentLowerLimit}
        </label>
        <input
          id="currentLowerLimit"
          name="currentLowerLimit"
          type="range"
          min="0"
          max={crLimits.currentUpperLimit}
          step="1"
          value={crLimits.currentLowerLimit}
          onChange={handleChange}
        />
        <label htmlFor="currentUpperLimit">
          To: {crLimits.currentUpperLimit}
        </label>
        <input
          id="currentUpperLimit"
          name="currentUpperLimit"
          type="range"
          min={crLimits.currentLowerLimit}
          max="30"
          step="1"
          value={crLimits.currentUpperLimit}
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
