// Checks once whether this browser can draw 3D then remembers the answer
let supported = null;

export function hasWebGL() {
  if (supported !== null) return supported;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    supported = !!gl;
    // free the test canvas right away so it doesn't count against the browser's limit
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supported = false;
  }
  return supported;
}
