import { firebaseConfig } from "./firebase-config.js";

const sec = document.getElementById("rsvp");
if (firebaseConfig.apiKey && sec) {
  const V = "10.12.2";
  const [{ initializeApp }, { getFirestore, collection, addDoc, serverTimestamp }] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  const db = getFirestore(initializeApp(firebaseConfig));
  const $ = (id) => document.getElementById(id);
  const KEY = "rsvp-answered";
  const form = $("rsvp-form"), done = $("rsvp-done"), err = $("rsvp-err"), send = $("rsvp-send");
  let status = null;

  const showDone = (st) => {
    form.hidden = true; done.hidden = false;
    done.textContent = st === "yes"
      ? "Thank you! We can't wait to celebrate with you ❤"
      : "We're sorry you can't make it. Thank you for letting us know.";
  };
  let prev = null;
  try { prev = localStorage.getItem(KEY); } catch (e) {}
  if (prev === "yes" || prev === "no") showDone(prev);
  sec.hidden = false;

  document.querySelectorAll(".choice").forEach(b => b.onclick = () => {
    status = b.dataset.v;
    document.querySelectorAll(".choice").forEach(x => x.classList.toggle("on", x === b));
  });

  // signature pad
  const cv = $("rsvp-sig"), ctx = cv.getContext("2d");
  ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1f3b5c";
  let drawing = false, inked = false;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.addEventListener("pointerdown", (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + .1, y + .1); ctx.stroke(); inked = true; });
  cv.addEventListener("pointermove", (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
  const end = () => { drawing = false; };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  $("sig-clear").onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); inked = false; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.textContent = "";
    const name = $("rsvp-name").value.trim();
    if (!name) { err.textContent = "Please enter your name."; return; }
    if (!status) { err.textContent = "Please choose if you will attend."; return; }
    let signature = "";
    if (inked) {
      const small = document.createElement("canvas"); small.width = 300; small.height = 120;
      small.getContext("2d").drawImage(cv, 0, 0, 300, 120);
      signature = small.toDataURL("image/png");
      if (signature.length > 60000) signature = "";
    }
    send.disabled = true;
    try {
      await addDoc(collection(db, "rsvps"), {
        name: name.slice(0, 60), status, message: $("rsvp-msg").value.trim().slice(0, 300), signature, createdAt: serverTimestamp()
      });
      try { localStorage.setItem(KEY, status); } catch (e2) {}
      showDone(status);
    } catch (e3) {
      send.disabled = false; err.textContent = "Something went wrong, please try again.";
    }
  });
}
