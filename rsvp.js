import { firebaseConfig } from "./firebase-config.js";

const sec = document.getElementById("rsvp");
if (firebaseConfig.apiKey && sec) {
  const V = "10.12.2";
  const [{ initializeApp }, { getFirestore, collection, addDoc, serverTimestamp }] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)
  ]);
  const db = getFirestore(initializeApp(firebaseConfig));
  const KEY = "rsvp-answered";
  const btns = document.getElementById("rsvp-btns");
  const done = document.getElementById("rsvp-done");
  const greet = document.getElementById("rsvp-greet");
  const nameEl = document.getElementById("rsvp-name");

  const showDone = (status) => {
    btns.hidden = true; greet.hidden = true; nameEl.hidden = true; done.hidden = false;
    done.textContent = status === "yes"
      ? "Thank you! We can't wait to celebrate with you ❤"
      : "We're sorry you can't make it. Thank you for letting us know.";
  };

  let prev = null;
  try { prev = localStorage.getItem(KEY); } catch (e) {}
  if (prev === "yes" || prev === "no") showDone(prev);
  sec.hidden = false;

  const send = async (status) => {
    btns.querySelectorAll("button").forEach(b => b.disabled = true);
    try {
      await addDoc(collection(db, "rsvps"), {
        name: nameEl.value.trim().slice(0, 60), status, createdAt: serverTimestamp()
      });
      try { localStorage.setItem(KEY, status); } catch (e) {}
      showDone(status);
    } catch (e) {
      btns.querySelectorAll("button").forEach(b => b.disabled = false);
      done.hidden = false; done.textContent = "Something went wrong, please try again.";
    }
  };
  document.getElementById("rsvp-yes").onclick = () => send("yes");
  document.getElementById("rsvp-no").onclick = () => send("no");
}
