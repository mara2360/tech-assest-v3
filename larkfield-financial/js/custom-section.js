// CUSTOM SECTION: opens each card from its orange dot.
// The movement itself is CSS (css/custom-section.css). This file decides when.
//
// What happens on a click:
//   1. findDot() measures where the dot is and how big the circle must grow
//   2. show(true) adds the class "is-open" to the card
//   3. The CSS sees that class and animates everything
// Closing removes the class, and the CSS shrinks the circle back into the dot.

// Wrapping it all in a function keeps these names out of the other files
(function () {
  var section = document.getElementById('custom-section');
  var cards = section.querySelectorAll('.cs-card');

  // Do the same setup for each of the three cards
  cards.forEach(function (card) {
    var front = card.querySelector('.cs-front');
    var inside = card.querySelector('.cs-inside');
    var art = card.querySelector('.cs-art');
    var dot = card.querySelector('.cs-dot');

    // 1. Where is the orange dot? Saved as percentages, so it works at any card size
    // For example, percent(150, 100, 200) is 25%: a quarter of the way along
    function percent(value, start, size) { return ((value - start) / size * 100).toFixed(2) + '%'; }

    function findDot() {
      // getBoundingClientRect() gives an element's place and size on the screen
      var d = dot.getBoundingClientRect(), f = front.getBoundingClientRect(), a = art.getBoundingClientRect();
      var x = d.left + d.width / 2, y = d.top + d.height / 2;
      card.style.setProperty('--dot-x', percent(x, f.left, f.width));      // on the card
      card.style.setProperty('--dot-y', percent(y, f.top, f.height));
      card.style.setProperty('--art-x', percent(x, a.left, a.width));      // on the drawing
      card.style.setProperty('--art-y', percent(y, a.top, a.height));

      // How big must the circle be? Twice the distance to the furthest corner, plus a little.
      // Math.hypot() is the straight-line distance (Pythagoras)
      var wide = Math.max(x - f.left, f.right - x), tall = Math.max(y - f.top, f.bottom - y);
      card.style.setProperty('--bloom', Math.ceil(Math.hypot(wide, tall) * 2.1) + 'px');
    }

    // 2. Open into the dot, or shrink back to it
    function show(open) {
      if (open) {
        // Put the tiny circle exactly on the dot first, without animating that part
        card.classList.add('is-measuring');
        findDot();
        front.querySelector('.cs-bloom').getBoundingClientRect();         // makes the browser apply it now
        card.classList.remove('is-measuring');
      }
      card.classList.toggle('is-open', open);
      front.inert = open;           // "inert" = cannot be clicked, tabbed to or read out
      inside.inert = !open;
      // Move keyboard users to the button they need next
      (open ? inside : front).querySelector('.cs-button').focus({ preventScroll: true });
    }

    front.querySelector('.cs-button').addEventListener('click', function () { show(true); });
    inside.querySelector('.cs-button').addEventListener('click', function () { show(false); });
    // Escape closes the card you are in
    card.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && card.classList.contains('is-open')) show(false);
    });
  });
})();
