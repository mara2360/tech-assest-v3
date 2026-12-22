// MAIN SCRIPT: starts Foundation, adds the description and runs the disclaimer.
// "$" is jQuery. $('.name') finds everything on the page with that class.

// Start every Foundation component on the page (Orbit, Accordion, Reveal, Smooth Scroll)
$(document).foundation();

// Code inside $(function () { ... }) waits until the page is ready
$(function () {

  // 1. Add the description between the slider and the four icon columns.
  //    Change the words here, not in index.html
  var description =
    'Larkfield Financial helps individuals and families make sense of their money. ' +
    'Tell us what you are working toward, and we will help you plan the steps to get there.';

  $('<section class="intro"><div class="grid-container"><p></p></div></section>')
    .insertAfter('.hero')
    .find('p')
    .text(description);

  // 2. Disclaimer: open the modal first, then follow the link on "Continue"
  var $link = $('#disclaimer-link');
  var $modal = $('#disclaimer');

  $link.on('click', function (event) {
    event.preventDefault();          // don't leave the page yet
    $modal.foundation('open');
  });

  $('#disclaimer-continue').on('click', function () {
    // The address comes from the link in the footer, so it only has to be changed there
    window.open($link.attr('href'), '_blank', 'noopener');
    $modal.foundation('close');
  });

  // Send keyboard users back to the link when the modal closes
  $modal.on('closed.zf.reveal', function () {
    $link.trigger('focus');
  });
});
