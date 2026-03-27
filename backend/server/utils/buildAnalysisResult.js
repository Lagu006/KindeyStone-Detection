const locations = [
  "Left Kidney - Lower Pole",
  "Right Kidney - Upper Pole",
  "Left Ureter",
  "Right Kidney - Mid Pole",
];

const stoneTypes = ["Calcium Oxalate", "Uric Acid", "Struvite", "Cystine"];

export function buildAnalysisResult(imageName) {
  const nameValue = imageName
    .split("")
    .reduce((sum, character) => sum + character.charCodeAt(0), 0);

  const detected = nameValue % 3 !== 0;
  const confidence = detected ? 82 + (nameValue % 14) : 90 + (nameValue % 8);
  const stoneSize = detected ? `${3 + (nameValue % 9)} mm` : "None";
  const stoneLocation = detected ? locations[nameValue % locations.length] : "No visible stone";
  const stoneType = detected ? stoneTypes[nameValue % stoneTypes.length] : "Not applicable";
  const recommendation = detected
    ? "Consult a urologist and confirm with detailed imaging."
    : "No urgent finding in this demo analysis. Continue routine follow-up.";

  return {
    detected,
    confidence,
    stoneSize,
    stoneLocation,
    stoneType,
    recommendation,
  };
}
