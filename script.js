// JavaScript makes the page interactive.
// Despite the name, it is NOT related to Java. The syntax just looks similar.

// 1. Put the current year in the footer.
//    document.getElementById finds the element with that id in index.html.
//    It's a bit like looking up an object by name.
const yearSpan = document.getElementById("year");
yearSpan.textContent = new Date().getFullYear();

// 2. Make the Discord button copy your username.
const discordButton = document.getElementById("discord-button");
const message = document.getElementById("message");

// addEventListener says "when this happens, run this function".
// It works like an ActionListener in Java Swing.
discordButton.addEventListener("click", function () {
  // Read the username stored in the button's data-username attribute
  const username = discordButton.dataset.username;

  // Copy it to the clipboard, then show a confirmation message
  navigator.clipboard.writeText(username)
    .then(function () {
      message.textContent = "Copied Discord username: " + username;
    })
    .catch(function () {
      // If copying fails (some browsers block it), just show the name instead
      message.textContent = "My Discord username: " + username;
    });
});
