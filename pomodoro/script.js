// The Pomodoro technique: focus for 25 minutes, then rest for 5. Repeat.

// 1. Settings. "const" means the value never changes (like "final" in Java).
const FOCUS_MINUTES = 25;
const BREAK_MINUTES = 5;

// 2. Find the parts of the page we need to change.
const timeText = document.getElementById("time");
const modeText = document.getElementById("mode");
const message = document.getElementById("message");
const countText = document.getElementById("count");
const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");

// 3. The timer's "state": the facts that change while it runs.
//    "let" means the value CAN change.
let isFocus = true;                        // true = focus time, false = break time
let secondsLeft = FOCUS_MINUTES * 60;      // we count in seconds
let timerId = null;                        // null = the timer is not running
let sessionsDone = 0;

// Turns a number of seconds into "MM:SS" text, e.g. 90 -> "01:30".
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);   // whole minutes
  const seconds = totalSeconds % 60;               // the remainder
  // padStart adds a leading zero, so 5 becomes "05"
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

// Copies the current state onto the page.
function updateScreen() {
  const time = formatTime(secondsLeft);
  timeText.textContent = time;
  modeText.textContent = isFocus ? "Focus time" : "Break time";
  // Also show the time in the browser tab, so you can see it from other tabs
  document.title = time + " | Pomodoro";
}

// Runs once every second while the timer is going.
function tick() {
  secondsLeft = secondsLeft - 1;

  if (secondsLeft <= 0) {
    // Time's up: count the session, then switch between focus and break.
    if (isFocus) {
      sessionsDone = sessionsDone + 1;
      countText.textContent = sessionsDone;
      message.textContent = "Nice work! Take a 5 minute break.";
    } else {
      message.textContent = "Break's over. Back to focus!";
    }
    isFocus = !isFocus;   // "!" flips true to false and false to true
    secondsLeft = (isFocus ? FOCUS_MINUTES : BREAK_MINUTES) * 60;
  }

  updateScreen();
}

// The Start/Pause button.
startButton.addEventListener("click", function () {
  if (timerId === null) {
    // Not running, so start. setInterval runs tick() every 1000 milliseconds
    // and gives back an id we need later to stop it.
    timerId = setInterval(tick, 1000);
    startButton.textContent = "Pause";
  } else {
    // Running, so pause. clearInterval stops the repeating tick().
    clearInterval(timerId);
    timerId = null;
    startButton.textContent = "Start";
  }
});

// The Reset button puts everything back to the beginning.
resetButton.addEventListener("click", function () {
  clearInterval(timerId);
  timerId = null;
  isFocus = true;
  secondsLeft = FOCUS_MINUTES * 60;
  startButton.textContent = "Start";
  message.textContent = "Work for 25 minutes, then take a 5 minute break.";
  updateScreen();
});

// Show the starting time as soon as the page loads.
updateScreen();
