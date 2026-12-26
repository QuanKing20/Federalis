"use strict";
// Desktop Chamber keyboard overlay. DOM-only: preserve game state, saves and original seat actions.
(() => {
  const html = document.documentElement;
  let obs = null, raf = 0, roving = "", seats = [], indexes = new Map(), active = -1, zoomed = false;
  const seatsOf = () => [...document.querySelectorAll("#main-content .lgx-plan .seat")];
  const nameOf = s => (s && (s.getAttribute("aria-label") || "")).trim();
  // A mode switch changes the label (party, vote, trust) but not the politician.
  const keyOf = s => s ? (s.getAttribute("data-seat-person") !== null ? "id:" + s.getAttribute("data-seat-person") : "label:" + nameOf(s)) : "";
  const set = (el, key, value) => { if (el.getAttribute(key) !== value) el.setAttribute(key, value); };

  function activate(i) {
    if (i < 0 || i >= seats.length) return;
    if (active !== i) {
      if (active >= 0) set(seats[active], "tabindex", "-1");
      set(seats[i], "tabindex", "0");
      active = i;
    }
    roving = keyOf(seats[i]);
  }

  // Magnification is local presentation state. No state or storage writes.
  function applyZoom(button) {
    if (!button) return;
    const plan = button.closest(".chamber-plan");
    const viewport = plan && plan.querySelector(".ch73-seat-viewport");
    if (!viewport) return;
    set(button, "aria-pressed", String(zoomed));
    set(button, "title", zoomed ? "Return to the full seating plan" : "Magnify seats for more precise selection");
    if (zoomed) {
      set(viewport, "data-ch73-zoom", "1");
      set(viewport, "role", "region");
      set(viewport, "aria-label", "Magnified seating plan");
      set(viewport, "tabindex", "0");
      // Centre the active seat inside the viewport, not the whole report.
      const seat = seats[active];
      if (seat && seat.getBoundingClientRect) {
        const r = seat.getBoundingClientRect(), v = viewport.getBoundingClientRect();
        viewport.scrollLeft += r.left + r.width/2 - v.left - viewport.clientWidth/2;
        viewport.scrollTop += r.top + r.height/2 - v.top - viewport.clientHeight/2;
      }
    } else {
      for (const attr of ["data-ch73-zoom","role","aria-label","tabindex"]) viewport.removeAttribute(attr);
      viewport.scrollLeft = viewport.scrollTop = 0;
    }
  }
  document.addEventListener("click", e => {
    const button = e.target && e.target.closest && e.target.closest(".lgx-plan .ch73-magnify");
    if (!button) return;
    zoomed = !zoomed;
    applyZoom(button);
  });

  function decorate() {
    const main = document.getElementById("main-content");
    const next = main && main.dataset.screen === "Legislature" ? seatsOf() : [];
    // Resolve the optional readout once per redraw, never per arrow key.
    floorLabel = next.length ? document.querySelector?.(".lgx-plan .chamber-plan-title")?.querySelector("span") : null;
    // Unrelated redraws (tooltips, meters, etc.) do not rewrite the accessibility tree.
    if (next.length === seats.length && next.every((s, i) => s === seats[i])) return;
    hovered=focused=null;
    seats = next;
    indexes = new Map(seats.map((s, i) => [s, i]));
    active = -1;
    if (!seats.length) { zoomed = false; html.removeAttribute("data-ch73kbd"); return; }
    let chosen = seats.findIndex(s => keyOf(s) === roving);
    if (chosen < 0) chosen = seats.findIndex(s => s.classList.contains("me"));
    if (chosen < 0) chosen = 0;
    seats.forEach((s, i) => {
      set(s, "tabindex", i === chosen ? "0" : "-1");
      set(s, "role", "button");
      set(s, "aria-posinset", String(i + 1));
      set(s, "aria-setsize", String(seats.length));
      if (!nameOf(s)) set(s, "aria-label", "Seat " + (i + 1) + " of " + seats.length);
    });
    active = chosen;
    roving = keyOf(seats[active]);
    set(html, "data-ch73kbd", "1");
    if (seats.length < 200) zoomed = false;
    if (zoomed && main.querySelector) applyZoom(main.querySelector(".lgx-plan .ch73-magnify"));
  }

  // Reuse the title line so identifying a seat never covers adjacent seats.
  let floorLabel=null, hovered=null, focused=null, pointerX=null, pointerY=null;
  function identify(){
    const seat=hovered||focused;
    const label=floorLabel;
    // Keep the same text node. A child replacement would wake every
    // document-wide childList observer while moving across the floor.
    const text=label?.firstChild;
    if(text?.nodeType!==3)return;
    if(seat&&seat.isConnected){
      if(!label.hasAttribute("data-floor-title"))label.dataset.floorTitle=label.textContent;
      text.nodeValue=nameOf(seat).split(" · ")[0];
      label.title=nameOf(seat);
    }else if(label.hasAttribute("data-floor-title")){
      text.nodeValue=label.dataset.floorTitle;
      label.removeAttribute("title");
      label.removeAttribute("data-floor-title");
    }
  }
  const seatAt=node=>node?.closest?.(".lgx-plan .seat")||null;
  // A stationary pointer can receive pointerover when keyboard focus scrolls
  // the enlarged plan, even though the user did not move their mouse.
  document.addEventListener("pointermove",e=>{
    if(e.clientX===pointerX&&e.clientY===pointerY)return;
    pointerX=e.clientX;pointerY=e.clientY;
    const seat=seatAt(e.target);
    if(seat&&!indexes.has(seat))decorate();
    if(seat===hovered)return;
    hovered=seat;identify();
  });
  document.addEventListener("pointerout",e=>{
    if(hovered&&seatAt(e.target)===hovered&&seatAt(e.relatedTarget)!==hovered){hovered=null;identify();}
  });
  document.addEventListener("focusout",e=>{
    if(focused&&e.target===focused){focused=null;identify();}
  });

  function seatIndex(e) {
    const s = e.target && e.target.closest && e.target.closest(".lgx-plan .seat");
    if (!s) return -1;
    // Handle a genuine replacement even if the observer's next frame has not fired yet.
    if (!indexes.has(s)) decorate();
    return indexes.get(s) ?? -1;
  }

  document.addEventListener("focusin", e => {
    const i=seatIndex(e);activate(i);
    if(i>=0){hovered=null;focused=seats[i];identify();}
  });
  document.addEventListener("keydown", e => {
    const i = seatIndex(e), n = seats.length;
    if (i < 0 || !n) return;
    let j = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + n) % n;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    else return; // Enter and Space remain with the original seat action.
    e.preventDefault();
    activate(j);
    if (seats[j].focus) seats[j].focus();
  });

  obs = new MutationObserver(() => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; decorate(); }); });
  window.CH73 = { version: "ch73", decorate };
  if (document.body) obs.observe(document.body, { childList: true, subtree: true });
  decorate();
})();
