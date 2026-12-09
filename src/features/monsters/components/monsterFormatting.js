export function capitalizeFirstLetter(string) {
  return string
    .split(" ")
    .map((element) => element.charAt(0).toUpperCase() + element.slice(1))
    .join(" ");
}

export function getSpeed(speed) {
  return Object.keys(speed)
    .map((type) => `${speed[type]} ${type}`)
    .join(", ");
}
