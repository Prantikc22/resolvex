const card = document.getElementById("card");
window.rx.onCoach(({ question, suggestions, facts }) => {
  document.getElementById("q").textContent = `“${question}”`;
  const s = document.getElementById("s");
  s.innerHTML = "";
  for (const text of suggestions) {
    const d = document.createElement("div");
    d.textContent = text;
    s.appendChild(d);
  }
  document.getElementById("f").textContent = (facts || []).map((f) => `From memory: ${f.text} — ${f.source}`).join("  ");
  card.classList.remove("show");
  requestAnimationFrame(() => card.classList.add("show"));
});
window.rx.onCoachHide(() => card.classList.remove("show"));
