// Sends the form without leaving the page. Without JavaScript it submits normally.
const form = document.getElementById("contact-form");
const status = document.getElementById("form-status");
const button = form.querySelector("button");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = "Sending…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    form.reset();
    status.textContent = "Message sent! I'll get back to you soon.";
  } catch {
    status.textContent = "That didn't send. Please try again, or message me on LinkedIn.";
  } finally {
    button.disabled = false;
  }
});
