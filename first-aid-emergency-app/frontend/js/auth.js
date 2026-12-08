function signup() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const mobile = document.getElementById("mobile").value;
  const emergency = document.getElementById("emergency").value;
  const age = document.getElementById("age").value;
  const gender = document.getElementById("gender").value;
  const blood = document.getElementById("blood").value;
  const health = document.getElementById("health").value;
  const password = document.getElementById("password").value;

  auth.createUserWithEmailAndPassword(email, password)
    .then(cred => {
      return db.collection("users").doc(cred.user.uid).set({
        name: name,
        email: email,
        mobile: mobile,
        emergency: emergency,
        age: age,
        gender: gender,
        blood: blood,
        health: health
      });
    })
    .then(() => {
      window.location.href = "dashboard.html";
    })
    .catch(err => alert(err.message));
}

function login() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  auth.signInWithEmailAndPassword(email, password)
    .then(() => {
      window.location.href = "dashboard.html";
    })
    .catch(err => alert(err.message));
}
