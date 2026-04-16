/* ══════════════════════════════════════
   SILK ANIMATED BACKGROUND
   Vanilla three.js port of the react-three-fiber Silk component
   ══════════════════════════════════════ */
(function () {
  if (typeof THREE === 'undefined') return;

  var container = document.getElementById('silkBg');
  if (!container) return;

  var vertexShader = [
    'varying vec2 vUv;',
    'varying vec3 vPosition;',
    'void main() {',
    '  vPosition = position;',
    '  vUv = uv;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
    '}'
  ].join('\n');

  var fragmentShader = [
    'varying vec2 vUv;',
    'varying vec3 vPosition;',
    'uniform float uTime;',
    'uniform vec3  uColor;',
    'uniform float uSpeed;',
    'uniform float uScale;',
    'uniform float uRotation;',
    'uniform float uNoiseIntensity;',
    'const float e = 2.71828182845904523536;',
    'float noise(vec2 texCoord) {',
    '  float G = e;',
    '  vec2  r = (G * sin(G * texCoord));',
    '  return fract(r.x * r.y * (1.0 + texCoord.x));',
    '}',
    'vec2 rotateUvs(vec2 uv, float angle) {',
    '  float c = cos(angle);',
    '  float s = sin(angle);',
    '  mat2  rot = mat2(c, -s, s, c);',
    '  return rot * uv;',
    '}',
    'void main() {',
    '  float rnd        = noise(gl_FragCoord.xy);',
    '  vec2  uv         = rotateUvs(vUv * uScale, uRotation);',
    '  vec2  tex        = uv * uScale;',
    '  float tOffset    = uSpeed * uTime;',
    '  tex.y += 0.03 * sin(8.0 * tex.x - tOffset);',
    '  float pattern = 0.6 +',
    '                  0.4 * sin(5.0 * (tex.x + tex.y +',
    '                                   cos(3.0 * tex.x + 5.0 * tex.y) +',
    '                                   0.02 * tOffset) +',
    '                           sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));',
    '  vec4 col = vec4(uColor, 1.0) * vec4(pattern) - rnd / 15.0 * uNoiseIntensity;',
    '  col.a = 1.0;',
    '  gl_FragColor = col;',
    '}'
  ].join('\n');

  var scene = new THREE.Scene();
  // Orthographic camera with bounds [-1,1] — plane geometry 2x2 fills the screen
  var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  var uniforms = {
    uTime:           { value: 0 },
    uSpeed:          { value: 5 },
    uScale:          { value: 1 },
    uNoiseIntensity: { value: 1.5 },
    uColor:          { value: new THREE.Color(0x6A7891) },
    uRotation:       { value: 0 }
  };

  var material = new THREE.ShaderMaterial({
    uniforms: uniforms,
    vertexShader: vertexShader,
    fragmentShader: fragmentShader
  });

  var geometry = new THREE.PlaneGeometry(2, 2);
  var mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  var clock = new THREE.Clock();
  function tick() {
    var delta = clock.getDelta();
    uniforms.uTime.value += 0.1 * delta;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  window.addEventListener('resize', function () {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
