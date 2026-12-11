/* Click the duck and it goes for a walk. Without JS it just sits there. */
(function () {
  "use strict";
  var duck = document.querySelector(".avatar");
  if (!duck) return;

  var SPEED = 21;                      // pixels a second. a duck is not in a hurry.
  var loose = false, walkTimer = null, crumbTimer = null, hold = null;
  var x = 0, y = 0;

  duck.setAttribute("role", "button");
  duck.setAttribute("tabindex", "0");
  duck.setAttribute("aria-label", "Let the duck out for a walk");
  duck.style.cursor = "pointer";

  function at() {
    var r = duck.getBoundingClientRect();
    return [r.left, r.top, r.width, r.height];
  }

  function start() {
    var r = at();
    x = r[0]; y = r[1];
    hold = document.createElement("div");   // keep its place so the page doesn't jump
    hold.style.cssText = "width:" + r[2] + "px;height:" + r[3] + "px;margin:30px 0 0 auto";
    duck.parentNode.insertBefore(hold, duck);
    duck.style.transition = "none";          // or it glides in from the corner
    duck.classList.add("loose");
    duck.style.transform = "translate(" + x + "px," + y + "px)";
    void duck.offsetWidth;                   // commit that before transitions resume
    duck.style.transition = "";
    duck.setAttribute("aria-label", "Send the duck back");
    loose = true;
    walkTimer = setTimeout(walk, 300);
  }

  function stop() {
    loose = false;
    clearTimeout(walkTimer); clearInterval(crumbTimer);
    walkTimer = crumbTimer = null;
    duck.style.transition = "none";
    duck.classList.remove("loose", "walking");
    duck.style.transform = "";
    void duck.offsetWidth;
    duck.style.transition = "";
    duck.setAttribute("aria-label", "Let the duck out for a walk");
    if (hold) { hold.parentNode.removeChild(hold); hold = null; }
  }

  function crumb() {
    var r = duck.getBoundingClientRect();
    var c = document.createElement("div");
    var s = 3 + Math.random() * 2.5;
    c.className = "crumb";
    c.style.width = c.style.height = s.toFixed(1) + "px";
    c.style.left = (r.left + r.width * 0.4 + (Math.random() * 8 - 4)).toFixed(0) + "px";
    c.style.top = (r.bottom - 8 + (Math.random() * 5 - 2)).toFixed(0) + "px";
    document.body.appendChild(c);
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 7000);
  }

  function walk() {
    if (!loose) return;
    var w = duck.offsetWidth, h = duck.offsetHeight;
    var ang = Math.random() * Math.PI * 2, hop = 70 + Math.random() * 150;
    var nx = Math.min(Math.max(8, x + Math.cos(ang) * hop), Math.max(8, innerWidth - w - 8));
    var ny = Math.min(Math.max(8, y + Math.sin(ang) * hop), Math.max(8, innerHeight - h - 8));
    var dist = Math.sqrt((nx - x) * (nx - x) + (ny - y) * (ny - y));
    var dur = Math.max(2.4, dist / SPEED);
    var face = nx > x ? -1 : 1;                 // the drawing faces left
    x = nx; y = ny;
    duck.style.transition = "transform " + dur.toFixed(2) + "s linear";
    duck.style.transform = "translate(" + nx.toFixed(0) + "px," + ny.toFixed(0) + "px) scaleX(" + face + ")";
    duck.classList.add("walking");
    clearInterval(crumbTimer);
    crumbTimer = setInterval(crumb, 620);
    setTimeout(function () {                    // a pause between hops
      clearInterval(crumbTimer); crumbTimer = null;
      duck.classList.remove("walking");
    }, dur * 1000);
    walkTimer = setTimeout(walk, dur * 1000 + 1200 + Math.random() * 2200);
  }

  duck.addEventListener("click", function () { loose ? stop() : start(); });
  duck.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); loose ? stop() : start(); }
  });
  addEventListener("resize", function () {
    if (!loose) return;
    x = Math.min(x, Math.max(8, innerWidth - duck.offsetWidth - 8));
    y = Math.min(y, Math.max(8, innerHeight - duck.offsetHeight - 8));
  });
})();
