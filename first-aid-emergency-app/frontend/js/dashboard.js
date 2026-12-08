function call(number) {
  window.location.href = "tel:" + number;
}



function logout() {
  firebase.auth().signOut().then(() => {
    window.location.href = "index.html";
  });
}

// Load user data
let emergencyNumber = "";

firebase.auth().onAuthStateChanged(user => {
  if (user) {
    firebase.firestore()
      .collection("users")
      .doc(user.uid)
      .get()
      .then(doc => {
        if (doc.exists) {
          const data = doc.data();

          document.getElementById("bloodGroup").innerText = data.blood;
          document.getElementById("contactNumber").innerText = data.emergency;

          // ✅ store emergency number globally
          emergencyNumber = data.emergency;
        }
      })
      .catch(error => {
        console.error("Error fetching user data:", error);
      });
  }
});

function callFamily() {
  if (!emergencyNumber) {
    alert("Emergency contact not available");
    return;
  }

  window.location.href = "tel:" + emergencyNumber;
}
