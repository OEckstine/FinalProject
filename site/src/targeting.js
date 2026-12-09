const relu = (x) => Math.max(0, x);
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

// one layer multiply inputs by weights adds the bias
function layer(inputs, { W, b }) {
  return W.map((row, i) =>
    row.reduce((sum, w, j) => sum + w * inputs[j], b[i]),
  );
}

// same scaling as python: age/100, lean -1..1, trust 0..1, online/14, supports 0 or 1
export function scoreVisitor(model, p) {
  const x = [
    p.age / 100,
    p.lean,
    p.trust,
    Math.min(p.online, 14) / 14,
    p.supports ? 1 : 0,
  ];
  const hidden = layer(x, model.layers[0]).map(relu);
  const [out] = layer(hidden, model.layers[1]);
  return sigmoid(out);
}

export function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem("case1103_profile"));
  } catch {
    return null;
  }
}
export function saveProfile(profile) {
  try {
    localStorage.setItem("case1103_profile", JSON.stringify(profile));
  } catch {}
}
