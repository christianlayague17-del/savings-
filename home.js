const $ = id => document.getElementById(id);
let mode = "login";

function setMode(m){
  mode = m;
  const reg = m === "register";
  $("tabLogin").setAttribute("aria-selected", !reg);
  $("tabReg").setAttribute("aria-selected", reg);
  $("confirmBox").hidden = !reg;
  $("pwHint").hidden = !reg;
  $("go").textContent = reg ? "Create account" : "Log in";
  $("pw").autocomplete = reg ? "new-password" : "current-password";
  $("msg").textContent = ""; $("msg").className = "err";
}
$("tabLogin").onclick = () => setMode("login");
$("tabReg").onclick = () => setMode("register");

document.querySelectorAll(".toggle").forEach(b => {
  b.onclick = () => {
    const i = $(b.dataset.for), show = i.type === "password";
    i.type = show ? "text" : "password";
    b.textContent = show ? "Hide" : "Show";
  };
});

$("phone").addEventListener("input", e => {
  e.target.value = e.target.value.replace(/\D/g, "").replace(/^0/, "");
});

function fail(t){ $("msg").className = "err"; $("msg").textContent = t; }

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const phone = $("phone").value, pw = $("pw").value;
  if (!/^9\d{9}$/.test(phone)) return fail("Enter a 10-digit mobile number that starts with 9.");
  if (mode === "register") {
    if (pw.length < 8 || pw.length > 20) return fail("Password must be 8 to 20 characters.");
    if (pw !== $("pw2").value) return fail("The two passwords don't match.");
  } else if (!pw) return fail("Enter your password.");
  $("msg").className = "err ok";
  $("msg").innerHTML = (mode === "register" ? "Account created. " : "Welcome back. ") +
    'Opening your tracker... <a href="tracker.html">Tap here if it does not open</a>';
  window.location.assign("tracker.html");
});