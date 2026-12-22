// THE 3D CARDS IN THE SLIDER (three.js)
// Three metal cards that never stop turning, one for each slide.
// Changing the slide (or swiping) sends one card away and brings in the next.
//
// WHAT TO CHANGE
//   Card names and colors ... the three card(...) lines near the end
//   Size of the card ........ SIZE
//   Speed of the turn ....... 0.7 in "spin += step * 0.7" (bigger = faster)
//   How far to swipe ........ 60 (pixels) in letGo()
//
// Using Spline instead? Put your scene's link in data-spline-url in index.html
// and the first part of this file shows it in place of these cards.
//
// Words used by three.js:
//   geometry = a shape          material = its color and how light hits it
//   mesh     = shape + material  group    = several meshes that move together
//   scene    = everything to draw, camera = where we look from, renderer = draws it

(function () {
  var $hero = $('.hero');
  var stage = document.getElementById('stage');
  var canvas = document.getElementById('cards');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Option A: a Spline scene ---------- */

  var splineUrl = $hero.data('spline-url');
  if (splineUrl) {
    // Load Spline's own player, then put the scene where the cards would be
    $('<script type="module" src="https://cdn.spline.design/@splinetool/viewer/build/spline-viewer.js">').appendTo('head');
    $(canvas).replaceWith($('<spline-viewer>').attr('url', splineUrl));
    $('#cards-pause').remove();      // it only controls our own cards
    $hero.addClass('has-3d');
    return;
  }

  /* ---------- Option B: our own cards ---------- */

  // This fails on browsers that cannot draw 3D, and then the slide pictures stay
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (error) {
    $('#cards-pause').remove();
    return;
  }
  $hero.addClass('has-3d');
  renderer.toneMapping = THREE.ACESFilmicToneMapping;    // keeps bright reflections from burning out

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.z = 13;

  /* ---------- Light ----------
     Metal looks like whatever is around it, so we build a small dark room with
     bright panels, photograph it, and use that as the reflection. */

  var room = new THREE.Scene();
  function panel(color, strength, w, h, x, y, z) {
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  }
  room.background = new THREE.Color('#3a4f86');
  panel('#dbeafc', 4.5, 2.5, 9, -7, 3, 5);        // tall white window on the left
  panel('#ffffff', 5, 9, 1, 0, 8, 3);       // strip above
  panel('#abe2f4', 5, 4, 6, 8, -1, 3);        // sky blue on the right
  panel('#5d9f96', 4, 12, 3, 0, -8, 2);       // teal from below
  panel('#ffffff', 3, 6, 3, 2, 3, -9);        // something for the backs to reflect
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(room, 0.03).texture;

  var lamp = new THREE.DirectionalLight('#ffffff', 2.4);
  lamp.position.set(-4, 5, 8);
  scene.add(lamp);

  /* ---------- What is printed on a card ----------
     Drawn on an ordinary 2D canvas, then used like a sticker. */

  function print(name, color, pattern) {
    var c = document.createElement('canvas');
    c.width = 1350; c.height = 850;
    var pen = c.getContext('2d');

    pen.strokeStyle = color;
    pen.globalAlpha = 0.5;
    pen.lineWidth = 2;
    for (var i = 0; i < 16; i++) { pen.beginPath(); pattern(pen, i); pen.stroke(); }
    pen.globalAlpha = 1;

    if (name) {
      pen.fillStyle = color;
      pen.font = '500 74px Newsreader, Georgia, serif';
      pen.fillText('Larkfield', 84, 146);
      pen.font = '400 62px Newsreader, Georgia, serif';
      pen.fillText(name, 84, 760);
      pen.fillStyle = '#fa7305';           // small orange mark
      pen.beginPath(); pen.arc(1240, 122, 24, 0, Math.PI * 2); pen.fill();
    }
    var texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  // Three line patterns, matching the drawings in the custom section
  function rings(pen, i) { pen.arc(1350, 850, 90 + i * 62, 0, Math.PI * 2); }
  function horizon(pen, i) { pen.moveTo(0, 640 - i * 6); pen.quadraticCurveTo(675, 640 - i * 62, 1350, 640 - i * 6); }
  function growth(pen, i) { pen.moveTo(0, 660 - i * 8); pen.bezierCurveTo(500, 650 - i * 14, 800, 560 - i * 34, 1350, 330 - i * 30); }

  /* ---------- Building a card ---------- */

  var W = 3.375, H = 2.125, R = 0.17, DEPTH = 0.05;      // the shape of a real bank card

  var outline = new THREE.Shape();
  outline.moveTo(-W / 2 + R, -H / 2);
  outline.lineTo(W / 2 - R, -H / 2); outline.absarc(W / 2 - R, -H / 2 + R, R, -Math.PI / 2, 0);
  outline.lineTo(W / 2, H / 2 - R);  outline.absarc(W / 2 - R, H / 2 - R, R, 0, Math.PI / 2);
  outline.lineTo(-W / 2 + R, H / 2); outline.absarc(-W / 2 + R, H / 2 - R, R, Math.PI / 2, Math.PI);
  outline.lineTo(-W / 2, -H / 2 + R); outline.absarc(-W / 2 + R, -H / 2 + R, R, Math.PI, Math.PI * 1.5);

  // Push the flat outline backward to give it thickness, with slightly rounded edges
  var body = new THREE.ExtrudeGeometry(outline, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 20 });
  body.translate(0, 0, -DEPTH / 2);
  var sticker = new THREE.PlaneGeometry(W, H);

  // name = words on the front, metal = color of the card,
  // ink = color of the words and lines, pattern = which drawing
  function card(name, metal, ink, pattern) {
    var group = new THREE.Group();
    group.add(new THREE.Mesh(body, new THREE.MeshPhysicalMaterial({
      color: metal, metalness: 0.5, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2
    })));
    [0, Math.PI].forEach(function (turn) {          // front, then back
      var side = new THREE.Mesh(sticker, new THREE.MeshStandardMaterial({
        map: print(turn ? '' : name, ink, pattern), transparent: true, metalness: 0.2, roughness: 0.5
      }));
      side.rotation.y = turn;
      side.position.z = (turn ? -1 : 1) * (DEPTH / 2 + 0.016);
      group.add(side);
    });
    scene.add(group);
    return group;
  }

  var cards = [];

  /* ---------- One card per slide ---------- */

  var SIZE = 1.3;             // how big the card on show is
  var active = 0;             // which slide, and so which card, is showing
  var spin = 0;               // how far everything has turned
  var push = 0;               // extra speed from a drag, fades away
  var phase = [0, 0, 0];      // each card's own starting angle
  var whirl = [0, 0, 0];      // extra turn a card makes as it arrives, fades to 0

  // Foundation's Orbit fires this whenever the slide changes
  $hero.on('slidechange.zf.orbit', function (event, $slide) {
    active = $slide.index();
    // The new card does one quick turn and lands with its front toward us
    phase[active] = still ? 0 : -spin - 0.9;
    whirl[active] = still ? 0 : -Math.PI * 2;
    draw();
  });

  /* ---------- Swiping ----------
     The card follows the mouse or finger. Let go after a long enough drag
     and it moves to the next or previous slide. */

  var dragStart = null, dragX = 0;
  var shift = 0;              // how far the card has been dragged sideways
  var unitsPerPixel = 0.01;   // set in resize()

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', function (event) {
    dragStart = dragX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', function (event) {
    if (dragStart === null) return;
    var moved = event.clientX - dragX;
    dragX = event.clientX;
    spin += moved * 0.006;
    push = moved * 0.2;
    // Never further than 1.4, so it stays clear of the words
    shift = Math.max(-1.4, Math.min(1.4, (dragX - dragStart) * unitsPerPixel));
    draw();
  });
  function letGo(event) {
    if (dragStart === null) return;
    var distance = dragX - dragStart;
    dragStart = null;
    shift = 0;
    canvas.style.cursor = 'grab';
    // Press the arrow buttons for the visitor, so Foundation still runs the slider
    if (event.type === 'pointerup' && Math.abs(distance) > 60) {
      $hero.find(distance < 0 ? '.orbit-next' : '.orbit-previous').trigger('click');
    }
    draw();
  }
  canvas.addEventListener('pointerup', letGo);
  canvas.addEventListener('pointercancel', letGo);

  /* ---------- Pause button ---------- */

  var playing = !still;
  function showPlaying() {
    $('#cards-pause').attr('aria-label', playing ? 'Pause the cards' : 'Play the cards')
      .find('i').toggleClass('fa-pause', playing).toggleClass('fa-play', !playing);
  }
  $('#cards-pause').on('click', function () { playing = !playing; push = 0; showPlaying(); draw(); });
  showPlaying();

  /* ---------- Size and framing ---------- */

  // Runs at the start and whenever the slider changes size.
  // A bigger camera.position.z stands further back, so the card looks smaller
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var phone = w < 640, tablet = w < 1024;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = phone ? 17.5 : tablet ? 17 : 12.5;
    unitsPerPixel = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z / h;
    // Slide the picture over to leave room for the caption
    camera.setViewOffset(w, h, phone ? 0 : tablet ? -w * 0.27 : -w * 0.24, phone ? -h * 0.2 : -h * 0.02, w, h);
    draw();
  }

  /* ---------- Drawing ---------- */

  var last = 0, queued = false, onScreen = true;

  // Ask for one new picture. Does nothing when the slider is out of view, to save battery
  function draw() {
    if (!queued && onScreen && cards.length) { queued = true; requestAnimationFrame(frame); }
  }

  // Moves everything a tiny step and draws it. While playing, it asks for the next one,
  // so this runs about 60 times a second
  function frame(now) {
    queued = false;
    var step = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (playing) spin += step * 0.7;                       // about 9 seconds a turn
    if (dragStart === null) { spin += push * step; push *= Math.exp(-step * 2.2); }

    var ease = still ? 1 : 1 - Math.exp(-step * 3.5);      // fast at first, then gentle
    var settling = false;

    cards.forEach(function (group, i) {
      var place = (i - active + 4) % 3 - 1;                // -1 = previous, 0 = showing, 1 = next
      var x = place * 2.4 + (place ? 0 : shift);           // the others wait to the side...
      var size = place ? 0 : SIZE;                         // ...shrunk down to nothing
      var y = playing && !place ? Math.sin(spin * 0.9) * 0.1 : 0;    // a gentle bob

      // Glide from where it is to where it should be
      if (Math.abs(x - group.position.x) > 0.002 || Math.abs(size - group.scale.x) > 0.002) settling = true;
      group.position.x += (x - group.position.x) * ease;
      group.position.y += (y - group.position.y) * ease;
      group.scale.setScalar(Math.max(0.0001, group.scale.x + (size - group.scale.x) * ease));
      group.visible = group.scale.x > 0.01;

      whirl[i] -= whirl[i] * ease * 0.7;
      if (Math.abs(whirl[i]) > 0.005) settling = true;
      // Subtracting the sine slows the turn while the front faces us and speeds up the back
      var turn = spin + phase[i] + whirl[i];
      group.rotation.set(0.12, turn - 0.65 * Math.sin(turn), -0.14);
    });

    renderer.render(scene, camera);
    if (playing || settling || Math.abs(push) > 0.01) draw();
  }

  new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    draw();
  }).observe(stage);

  // Wait for the headline font, because it is also printed on the cards
  Promise.all([document.fonts.load('500 74px Newsreader'), document.fonts.load('400 62px Newsreader')]).finally(function () {
    // One card per slide, in order: name, metal color, ink color, pattern
    cards = [
      card('Financial Planning', '#0a2fa6', '#e8f6fc', rings),
      card('Retirement Planning', '#7cc7bb', '#061029', horizon),
      card('Investment Planning', '#f4f8fb', '#0a1638', growth)
    ];
    cards.forEach(function (group) { group.scale.setScalar(0.0001); });   // the first one grows in
    if (still) spin = -1.1;       // standing still, at an angle that shows the front
    else phase[0] = -0.9;
    new ResizeObserver(resize).observe(stage);
    resize();
  });
})();
