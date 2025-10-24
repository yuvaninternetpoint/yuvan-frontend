const API_BASE = "https://yuvan-backend.onrender.com/api";

// ---------------------- LOGIN FUNCTION ----------------------
async function doLogin() {
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value.trim();

  if (!email || !password) {
    alert("Please enter both email and password!");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      alert(`✅ ${data.message}`);

      if (data.role === "admin") {
        window.location.href = "admin.html";
      } else {
        window.location.href = "dashboard.html";
      }
    } else {
      alert(`❌ ${data.error || "Login failed"}`);
    }
  } catch (err) {
    console.error(err);
    alert("⚠️ Server not reachable. Please try again later.");
  }
}

// ---------------------- SIGNUP FUNCTION ----------------------
async function showSignup() {
  const email = prompt("Enter your email:");
  const password = prompt("Enter your password:");

  if (!email || !password) {
    alert("Signup cancelled or invalid input.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    alert(`✅ ${data.message}`);
  } catch (err) {
    console.error(err);
    alert("⚠️ Could not connect to backend.");
  }
}
