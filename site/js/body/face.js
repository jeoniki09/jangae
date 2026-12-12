'use strict';
/* ---------- faces, painted on a canvas: one texture per expression ---------- */
// The face texture covers the front of the head: 103° across, from the forehead to the chin.
const FACE = { phi: 1.8, th0: Math.PI * 0.3, th1: Math.PI * 0.86 };
function faceY(thDeg) { return (thDeg / 180 * Math.PI - FACE.th0) / (FACE.th1 - FACE.th0); }
function faceX(degFromFront) { return 0.5 + degFromFront / (FACE.phi * 180 / Math.PI); }
const hexCss = c => '#' + new THREE.Color(c).getHexString();
function lipsMark(g, x, y, k, rot) {
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(k, k);
  g.fillStyle = 'rgba(196,28,52,.82)';
  g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-7, -9, 0, -3); g.quadraticCurveTo(7, -9, 14, 0); g.quadraticCurveTo(0, 4, -14, 0); g.fill();
  g.beginPath(); g.moveTo(-13, 2); g.quadraticCurveTo(0, 14, 13, 2); g.quadraticCurveTo(0, 6, -13, 2); g.fill();
  g.restore();
}
function drawFace(s, expr) {
  return canvasTex(512, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const ink = '#17121a', eyeY = faceY(90) * H, browY = faceY(76) * H, mouthY = faceY(118) * H;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const sx of [-1, 1]) {
      const cx = faceX(sx * 24) * W, cy = faceY(106) * H;
      const r = g.createRadialGradient(cx, cy, 2, cx, cy, 46); r.addColorStop(0, s.female ? 'rgba(240,110,120,.32)' : 'rgba(230,110,110,.2)'); r.addColorStop(1, 'rgba(230,110,110,0)');
      g.fillStyle = r; g.fillRect(cx - 50, cy - 50, 100, 100);
    }
    for (const sx of [-1, 1]) {
      const cx = faceX(sx * 20) * W, cy = eyeY;
      const ew = s.female ? 44 : 42, eh = s.female ? 34 : 31;
      if (expr === 'hurt' || expr === 'ko') {
        g.strokeStyle = ink; g.lineWidth = expr === 'hurt' ? 9 : 7;
        g.beginPath();
        if (expr === 'hurt') { g.moveTo(cx + sx * ew * 0.8, cy - eh * 0.45); g.lineTo(cx - sx * ew * 0.6, cy); g.lineTo(cx + sx * ew * 0.8, cy + eh * 0.45); }
        else { g.moveTo(cx - ew * 0.85, cy); g.quadraticCurveTo(cx, cy + eh * 0.55, cx + ew * 0.85, cy); }
        g.stroke();
        continue;
      }
      const open = expr === 'shout' ? 1.15 : 1;
      g.fillStyle = '#fbf8f4';
      g.beginPath(); g.ellipse(cx, cy + 3, ew * 0.85, eh * 0.62 * open, 0, 0, Math.PI * 2); g.fill();
      const ir = eh * 0.72 * open;
      const gi = g.createLinearGradient(cx, cy - ir, cx, cy + ir); gi.addColorStop(0, s.irisDark); gi.addColorStop(0.6, s.iris); gi.addColorStop(1, '#eef4ff');
      g.fillStyle = gi; g.beginPath(); g.ellipse(cx + sx * -2, cy + 4, ir * 0.78, ir, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0d0a12'; g.beginPath(); g.ellipse(cx + sx * -2, cy + 6, ir * 0.36, ir * 0.48, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx + sx * -2 - 7, cy - 4, 6, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + sx * -2 + 6, cy + 13, 3, 3, 0, 0, Math.PI * 2); g.fill();
      const lid = expr === 'shout' ? 0.02 : s.lids;
      g.save(); g.beginPath(); g.rect(cx - ew, cy - eh, ew * 2, eh * 2 * lid + 2); g.clip();
      g.fillStyle = hexCss(s.skin); g.fillRect(cx - ew, cy - eh, ew * 2, eh * 2); g.restore();
      g.strokeStyle = ink; g.lineWidth = s.female ? 8 : 7;
      const ly = cy - eh + eh * 2 * lid;
      g.beginPath(); g.moveTo(cx - sx * ew * 0.9, ly + 6); g.quadraticCurveTo(cx, ly - 6, cx + sx * ew * 0.95, ly + 4); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(cx + sx * ew * 0.92, ly + 3); g.lineTo(cx + sx * (ew + 12), ly - 6); g.stroke();
      if (s.female) { g.beginPath(); g.moveTo(cx + sx * ew * 0.75, ly); g.lineTo(cx + sx * (ew + 6), ly - 14); g.stroke(); }
      g.lineWidth = 3; g.strokeStyle = 'rgba(23,18,26,.7)';
      g.beginPath(); g.moveTo(cx - ew * 0.6, cy + eh * 0.62); g.quadraticCurveTo(cx, cy + eh * 0.78, cx + ew * 0.6, cy + eh * 0.6); g.stroke();
    }
    // eyebrows
    g.strokeStyle = hexCss(s.hair); g.lineWidth = s.female ? 7 : 9;
    for (const sx of [-1, 1]) {
      const cx = faceX(sx * 21) * W;
      const tilt = expr === 'hurt' ? 10 : expr === 'shout' ? -6 : s.brows === 'stern' ? 7 : s.marks === 'sukuna' ? -4 : 3;
      g.beginPath(); g.moveTo(cx - sx * 40, browY + (s.marks === 'sukuna' ? 4 : 0) + tilt); g.quadraticCurveTo(cx, browY - 8, cx + sx * 42, browY + 6); g.stroke();
    }
    g.strokeStyle = 'rgba(120,70,60,.55)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(faceX(1) * W, faceY(98) * H); g.lineTo(faceX(-1.5) * W, faceY(106) * H); g.stroke();
    // mouth
    const mx = faceX(0) * W;
    g.strokeStyle = ink; g.lineWidth = 6; g.fillStyle = '#3a0d14';
    if (expr === 'shout' || (expr === 'normal' && s.mouth === 'grin')) {
      const w = expr === 'shout' ? 46 : 52, h = expr === 'shout' ? 36 : 22;
      g.beginPath(); g.moveTo(mx - w, mouthY - 6); g.quadraticCurveTo(mx, mouthY + h * 2, mx + w, mouthY - 6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx - w + 8, mouthY - 3); g.lineTo(mx + w - 8, mouthY - 3); g.lineTo(mx + w - 14, mouthY + 7); g.lineTo(mx - w + 14, mouthY + 7); g.closePath(); g.fill();
    } else if (expr === 'hurt') {
      g.fillStyle = '#ffffff'; g.fillRect(mx - 30, mouthY - 8, 60, 18); g.strokeRect(mx - 30, mouthY - 8, 60, 18);
      g.lineWidth = 3; g.beginPath(); g.moveTo(mx - 30, mouthY + 1); g.lineTo(mx + 30, mouthY + 1); g.stroke();
    } else if (expr === 'ko') {
      g.beginPath(); g.ellipse(mx, mouthY + 4, 12, 9, 0, 0, Math.PI * 2); g.fill();
    } else if (s.mouth === 'lips') {
      g.fillStyle = '#d9707a'; g.beginPath(); g.ellipse(mx, mouthY + 2, 22, 9, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#8a3040'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx - 20, mouthY + 2); g.quadraticCurveTo(mx, mouthY + 6, mx + 20, mouthY + 2); g.stroke();
    } else if (s.mouth === 'smile') {
      g.beginPath(); g.moveTo(mx - 28, mouthY - 2); g.quadraticCurveTo(mx, mouthY + 16, mx + 28, mouthY - 2); g.stroke();
    } else if (s.mouth === 'flat') {
      g.beginPath(); g.moveTo(mx - 24, mouthY + 4); g.lineTo(mx + 24, mouthY + 4); g.stroke();
    } else {
      g.beginPath(); g.moveTo(mx - 26, mouthY + 4); g.quadraticCurveTo(mx + 4, mouthY + 12, mx + 30, mouthY - 4); g.stroke();
    }
    if (s.marks === 'sukuna') {
      g.fillStyle = ink; g.strokeStyle = ink; g.lineWidth = 7;
      const fy = faceY(66) * H, fx = faceX(0) * W;
      g.beginPath(); g.moveTo(fx - 26, fy + 10); g.lineTo(fx, fy - 12); g.lineTo(fx + 26, fy + 10); g.lineTo(fx, fy - 1); g.closePath(); g.fill();
      for (const sx of [-1, 1]) {
        const cx = faceX(sx * 30) * W, cy = faceY(100) * H;
        g.beginPath(); g.moveTo(cx - sx * 14, cy - 8); g.quadraticCurveTo(cx + sx * 6, cy + 18, cx - sx * 4, cy + 46); g.stroke();
        g.beginPath(); g.moveTo(cx + sx * 4, cy + 10); g.lineTo(cx + sx * 20, cy + 6); g.stroke();
      }
    } else if (s.marks === 'kiss') {
      lipsMark(g, faceX(-30) * W, faceY(103) * H, 1.15, -0.3); lipsMark(g, faceX(-17) * W, faceY(112) * H, 0.9, 0.2);
      lipsMark(g, faceX(28) * W, faceY(101) * H, 1.1, 0.35); lipsMark(g, faceX(34) * W, faceY(114) * H, 0.85, -0.15); lipsMark(g, faceX(-36) * W, faceY(84) * H, 0.75, 0.5);
    } else if (s.marks === 'dirt') {
      // 하율: grime on the cheeks and the forehead
      g.fillStyle = 'rgba(112,96,40,.32)';
      for (const [dx, dy, r, a] of [[-30, 104, 17, 0.4], [27, 110, 12, -0.3], [9, 70, 11, 0.2], [-14, 124, 8, 0], [34, 94, 7, 0.6]]) { g.beginPath(); g.ellipse(faceX(dx) * W, faceY(dy) * H, r * 1.4, r, a, 0, TAU); g.fill(); }
    } else if (s.marks === 'acne') {
      // 예성: spots
      g.fillStyle = 'rgba(204,62,72,.8)';
      for (const [dx, dy, r] of [[-30, 104, 5], [-24, 112, 4], [-37, 110, 3.5], [-28, 96, 3], [28, 102, 5], [35, 112, 4], [22, 114, 3], [6, 66, 4], [-9, 71, 3.5], [14, 74, 3]]) { g.beginPath(); g.arc(faceX(dx) * W, faceY(dy) * H, r, 0, TAU); g.fill(); }
    } else if (s.marks === 'cheek') {
      // 제웅: cheekbones high and shiny
      for (const sx of [-1, 1]) {
        const cx = faceX(sx * 31) * W, cy = faceY(100) * H;
        g.fillStyle = 'rgba(255,160,110,.42)'; g.beginPath(); g.ellipse(cx, cy, 30, 18, sx * 0.3, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(cx - sx * 7, cy - 7, 9, 5, sx * 0.3, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(120,62,40,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy - 6, 25, 0.35, Math.PI - 0.35); g.stroke();
      }
    } else if (s.marks === 'mask') {
      // 한길: a grey face mask from the nose to the chin (it hides the mouth)
      const t = faceY(97) * H, b = faceY(146) * H, l = faceX(-46) * W, r = faceX(46) * W, mx2 = faceX(0) * W;
      g.fillStyle = '#8b8e95'; g.strokeStyle = '#55585f'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(l, t + 18); g.quadraticCurveTo(mx2 - 40, t - 4, mx2, t - 10); g.quadraticCurveTo(mx2 + 40, t - 4, r, t + 18);
      g.quadraticCurveTo(r - 6, b - 30, mx2 + 30, b); g.quadraticCurveTo(mx2, b + 10, mx2 - 30, b); g.quadraticCurveTo(l + 6, b - 30, l, t + 18); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(70,72,78,.55)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(mx2, t - 8); g.lineTo(mx2, b + 6); g.stroke();
      for (const k of [0.35, 0.6]) { g.beginPath(); g.moveTo(l + 10, t + 18 + (b - t) * k); g.quadraticCurveTo(mx2, t + (b - t) * k + 6, r - 10, t + 18 + (b - t) * k); g.stroke(); }
    } else if (s.marks === 'scar') {
      g.strokeStyle = 'rgba(150,80,70,.9)'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(faceX(9) * W, faceY(113) * H); g.lineTo(faceX(14) * W, faceY(124) * H); g.stroke();
    }
  });
}
// an anime head: a sphere with a narrower, longer jaw
function shapeHead(geo, R, jaw) {
  const p = geo.attributes.position, j = jaw === undefined ? 0.32 : jaw;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ny = y / R;
    if (ny < 0) { const k = 1 + ny * j; x *= k; z *= 1 + ny * 0.12; y *= 1.16; }
    x *= 0.94;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}
/* ---------- portrait faces ----------
   Each fighter's face is cut from their portrait at build time (levelled, scaled so eye-to-chin is the same for
   everyone, white-balanced to the body's skin) and wrapped onto the front of the head, projected straight from the
   front so it reads undistorted to the camera. A soft oval mask blends it into the skin. */
// the cut-out faces (FACE_IMG) and their measurements (FACE_META) are in data/faces.js
const GRAD_SOFT = (() => {
  const t = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 192, 192, 192, 255, 228, 228, 228, 255, 250, 250, 250, 255]), 4, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
const FACE_K = { size: 0.42, eyeIY: 0.42 };       // the crop's width on the head, and where the eyes sit in it
const FACE_MASK = { cx: 0.5, cy: 0.565, rx: 0.37, ry: 0.32 };
const FACE_MODE = { photo: true }; // (V77) always the photo faces (the 사진 얼굴 switch is gone)
const faceTexCache = {};
function photoFaceTex(id) {
  if (faceTexCache[id]) return faceTexCache[id];
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  const img = new Image();
  img.onload = () => {
    g.clearRect(0, 0, 256, 256); g.drawImage(img, 0, 0, 256, 256);
    g.globalCompositeOperation = 'destination-in';
    const M = Object.assign({}, FACE_MASK, (FACE_META && FACE_META[id] && FACE_META[id].mask) || {});
    g.save(); g.translate(M.cx * 256, M.cy * 256); g.scale(M.rx * 256, M.ry * 256);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.74, 'rgba(0,0,0,1)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
    g.globalCompositeOperation = 'source-over';
    tex.needsUpdate = true;
  };
  if (FACE_IMG[id]) img.src = FACE_IMG[id];
  faceTexCache[id] = tex;
  return tex;
}
// the front of the head again, slightly larger, with texture coordinates projected from the front
function photoFaceGeo(R, jaw, eyeY) {
  const src = shapeHead(new THREE.SphereGeometry(R * 1.004, 44, 32), R * 1.004, jaw).toNonIndexed();
  const P = src.attributes.position, N = src.attributes.normal, keep = [];
  for (let i = 0; i < P.count; i += 3) if (P.getZ(i) > R * 0.22 && P.getZ(i + 1) > R * 0.22 && P.getZ(i + 2) > R * 0.22) keep.push(i);
  const pos = new Float32Array(keep.length * 9), nor = new Float32Array(keep.length * 9), uv = new Float32Array(keep.length * 6);
  keep.forEach((i, t) => {
    for (let k = 0; k < 3; k++) {
      const s = i + k, d = t * 3 + k, x = P.getX(s), y = P.getY(s);
      pos[d * 3] = x; pos[d * 3 + 1] = y; pos[d * 3 + 2] = P.getZ(s);
      nor[d * 3] = N.getX(s); nor[d * 3 + 1] = N.getY(s); nor[d * 3 + 2] = N.getZ(s);
      uv[d * 2] = 0.5 + x / FACE_K.size; uv[d * 2 + 1] = 1 - (FACE_K.eyeIY - (y - eyeY) / FACE_K.size);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeBoundingSphere(); g.userData.keep = true;
  return g;
}
