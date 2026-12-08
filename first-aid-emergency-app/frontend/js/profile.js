firebase.auth().onAuthStateChanged(user => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  document.getElementById("userEmail").innerText = user.email;

  db.collection("users").doc(user.uid).get().then(doc => {
    if (!doc.exists) return;

    const data = doc.data();

    document.getElementById("editName").innerText = data.name || "User";
    editBlood.value = data.blood || "";
    editHealth.value = data.health || "";
    editEmergency.value = data.emergency || "";
  });
});

function enableEdit() {
  document.querySelectorAll("input").forEach(i => i.disabled = false);
  document.getElementById("saveBtn").style.display = "inline-block";
}

function saveProfile() {
  const user = firebase.auth().currentUser;
  if (!user) return;

  db.collection("users").doc(user.uid).set({
    name: document.getElementById("editName").innerText,
    blood: editBlood.value,
    health: editHealth.value,
    emergency: editEmergency.value
  }, { merge: true })
  .then(() => {
    alert("Profile updated ✅");
    document.querySelectorAll("input").forEach(i => i.disabled = true);
    document.getElementById("saveBtn").style.display = "none";
  })
  .catch(err => alert(err.message));
}
function goBack() {
  window.location.href = "dashboard.html";
}
