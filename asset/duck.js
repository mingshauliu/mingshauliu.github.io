/* Click the duck and it walks one lap: off the left edge, back in from the
   right, home again. It goes in short waddling steps with a stand-still
   between them, the same gait as the duck in the game. Without JS it just
   sits there. */
(function () {
  "use strict";
  var duck = document.querySelector(".avatar");
  if (!duck) return;

  var SPEED = 21;                      // pixels a second. a duck is not in a hurry.
  var walking = false, crumbTimer = null, legTimer = null, hold = null;
  var homeX = 0, homeY = 0, at = 0;

  duck.setAttribute("role", "button");
  duck.setAttribute("tabindex", "0");
  duck.setAttribute("aria-label", "Send the duck for a walk");
  duck.style.cursor = "pointer";

  function place(px, instant) {        // instant skips the transition, for the wrap
    if (instant) duck.style.transition = "none";
    duck.style.transform = "translate(" + px.toFixed(0) + "px," + homeY.toFixed(0) + "px)";
    if (instant) { void duck.offsetWidth; duck.style.transition = ""; }
    at = px;
  }

  function walkTo(to, then) {          // a few steps at a time, pausing between
    if (!walking) return;
    var left = to - at;
    if (Math.abs(left) < 1) { then(); return; }

    var hop = Math.min(Math.abs(left), 70 + Math.random() * 80);
    var dur = Math.max(2.4, hop / SPEED);
    duck.style.transition = "transform " + dur.toFixed(2) + "s linear";
    place(at + (left < 0 ? -hop : hop));
    duck.classList.add("walking");
    clearInterval(crumbTimer);
    crumbTimer = setInterval(crumb, 620);

    legTimer = setTimeout(function () {       // step over: stand still a moment
      clearInterval(crumbTimer); crumbTimer = null;
      duck.classList.remove("walking");
      legTimer = setTimeout(function () { walkTo(to, then); },
                            1200 + Math.random() * 2200);
    }, dur * 1000);
  }

  function start() {
    var r = duck.getBoundingClientRect();
    homeX = r.left; homeY = r.top;
    hold = document.createElement("div");   // keep its place so the page doesn't jump
    hold.style.cssText = "width:" + r.width + "px;height:" + r.height + "px;margin:30px 0 0 auto";
    duck.parentNode.insertBefore(hold, duck);
    duck.style.transition = "none";         // or it glides in from the corner
    duck.classList.add("loose");
    at = homeX;
    place(homeX, true);
    duck.setAttribute("aria-label", "Call the duck back");
    walking = true;
    walkTo(-duck.offsetWidth, function () { // out of sight on the left
      place(innerWidth, true);              // and back in from the right
      walkTo(homeX, stop);
    });
  }

  function stop() {
    walking = false;
    clearTimeout(legTimer); clearInterval(crumbTimer);
    legTimer = crumbTimer = null;
    duck.style.transition = "none";
    duck.classList.remove("loose", "walking");
    duck.style.transform = "";
    void duck.offsetWidth;
    duck.style.transition = "";
    duck.setAttribute("aria-label", "Send the duck for a walk");
    if (hold) { hold.parentNode.removeChild(hold); hold = null; }
  }

  function crumb() {
    var r = duck.getBoundingClientRect();
    if (r.right < 0 || r.left > innerWidth) return;     // none while off-screen
    var c = document.createElement("div");
    var s = 3 + Math.random() * 2.5;
    c.className = "crumb";
    c.style.width = c.style.height = s.toFixed(1) + "px";
    c.style.left = (r.left + r.width * 0.4 + (Math.random() * 8 - 4)).toFixed(0) + "px";
    c.style.top = (r.bottom - 8 + (Math.random() * 5 - 2)).toFixed(0) + "px";
    document.body.appendChild(c);
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 7000);
  }

  function toggle() { walking ? stop() : start(); }
  duck.addEventListener("click", toggle);
  duck.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
  });
})();
