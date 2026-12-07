import { firebaseConfig } from "./firebase-config.js";

const id = new URLSearchParams(location.search).get("g");
const sec = document.getElementById("rsvp");

if (firebaseConfig.apiKey && id && /^[a-z0-9]{6,24}$/.test(id)) {
  const V = "10.12.2";
  const [{ initializeApp }, { getFirestore, doc, getDoc, updateDoc, serverTimestamp }] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  const db = getFirestore(initializeApp(firebaseConfig));
  const ref = doc(db, "invites", id);
  const greet = document.getElementById("rsvp-greet");
  const btns = document.getElementById("rsvp-btns");
  const done = document.getElementById("rsvp-done");

  const render = (d) => {
    if (d.name) greet.textContent = "Dear " + d.name + ", let us know if you can join us";
    if (d.status === "yes" || d.status === "no") {
      btns.hidden = true; greet.hidden = true; done.hidden = false;
      done.textContent = d.status === "yes"
        ? "Thank you! We can't wait to celebrate with you ❤"
        : "We're sorry you can't make it. Thank you for letting us know.";
    }
    sec.hidden = false;
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      render(snap.data());
      const send = async (status) => {
        btns.querySelectorAll("button").forEach(b => b.disabled = true);
        try {
          await updateDoc(ref, { status, respondedAt: serverTimestamp() });
          render({ ...snap.data(), status });
        } catch (e) {
          // already answered (rules allow one reply only) or network error: show the stored answer
          const again = await getDoc(ref);
          if (again.exists() && again.data().status !== "pending") render(again.data());
          else btns.querySelectorAll("button").forEach(b => b.disabled = false);
        }
      };
      document.getElementById("rsvp-yes").onclick = () => send("yes");
      document.getElementById("rsvp-no").onclick = () => send("no");
    }
  } catch (e) { /* link not valid or offline: keep the section hidden */ }
}
