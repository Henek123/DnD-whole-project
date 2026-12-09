import React from "react";
import tresholds from "./xptresholds.js";

export default function Calculator() {
  const [numOfPlayers, setNumOfPlayers] = React.useState(1);
  function checkNumOfPlayers(event) {
    let value = event.target.value;
    if (value > 10) value = 10;
    if (value < 0) value = 1;
    setNumOfPlayers(value);
  }
  console.log(typeof numOfPlayers);
  const inputs = [...Array(Number(numOfPlayers))].map((e, i) => (
    <input key={i} type="number"></input>
  ));

  return (
    <div>
      <input
        type="number"
        min="1"
        max="10"
        onChange={checkNumOfPlayers}
        value={numOfPlayers}
      ></input>
      {inputs}
    </div>
  );
}
