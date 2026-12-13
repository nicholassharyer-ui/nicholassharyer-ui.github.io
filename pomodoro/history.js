// NEW (2026-12-12): Task history.
//
// Before a session you can type what you're working on ("Chapter 3 notes").
// Every finished focus session is saved in data.history, with its day, time,
// task, the pet you studied with and the XP it earned. The History drawer shows:
//   - totals for today, the last 7 days and all time,
//   - a small bar chart of sessions per day for the last week,
//   - every session, grouped by day, newest first.

const taskInput = document.getElementById("task-input");
const historyButton = document.getElementById("history-button");
const historyDrawer = document.getElementById("history");
const historyStats = document.getElementById("history-stats");
const historyChart = document.getElementById("history-chart");
const historyList = document.getElementById("history-list");

const MAX_HISTORY = 1000;   // keep the save small: only the latest 1000 sessions

// Older saves don't have these yet
if (!Array.isArray(data.history)) {
  data.history = [];
}
if (typeof data.currentTask !== "string") {
  data.currentTask = "";
}
// NEW (2026-12-12): tasksDone = how many tasks you've ticked off, ever.
// taskSessions = focus sessions finished since you last ticked one off.
if (typeof data.tasksDone !== "number") {
  data.tasksDone = 0;
}
if (typeof data.taskSessions !== "number") {
  data.taskSessions = 0;
}

// The task box remembers what you typed, even after a reload
taskInput.value = data.currentTask;
taskInput.addEventListener("input", function () {
  data.currentTask = taskInput.value;
  saveData();
});

// NEW (2026-12-12): the "✓ Done" button ticks off the task you're working on.
// You need to finish at least one focus session on a task before you can tick it
// off. That way each task only counts once, and you can't tick off the same
// thing over and over (it counts for the "Getting Things Done" milestones).
const taskDoneButton = document.getElementById("task-done");
taskDoneButton.addEventListener("click", function () {
  const task = data.currentTask.trim();
  if (task === "") {
    message.textContent = "Type what you're studying first, then tick it off when it's done.";
    return;
  }
  if (data.taskSessions === 0) {
    message.textContent = "Finish a focus session on “" + task + "” first, then tick it off!";
    return;
  }
  data.tasksDone = data.tasksDone + 1;
  data.taskSessions = 0;
  data.currentTask = "";
  taskInput.value = "";
  saveData();
  message.textContent = "✓ “" + task + "” done! That's " + data.tasksDone
    + (data.tasksDone === 1 ? " task" : " tasks") + " ticked off.";
  petSay("taskDone");   // CHANGED (2026-12-13): its own task lines (quiet if you're focusing)
  noteTaskDone();   // achievements.js
});

// Called by rewardFocusSession (script.js) when a focus session is finished.
// CHANGED (2026-12-12): "minutes" is how long the session really was
function recordSession(xpEarned, minutes) {
  const now = new Date();
  data.history.push({
    day: todayString(),
    time: String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0"),
    task: data.currentTask.trim(),
    species: data.pet.species,
    name: data.pet.name,
    minutes: minutes,   // CHANGED (2026-12-12): the real length (older entries say 25, which they were)
    xp: xpEarned,
  });
  // NEW (2026-12-12): a session on a named task means that task can now be ticked off
  if (data.currentTask.trim() !== "") {
    data.taskSessions = data.taskSessions + 1;
  }
  // Too many? Remove the oldest ones from the front of the list
  while (data.history.length > MAX_HISTORY) {
    data.history.shift();
  }
  if (!historyDrawer.hidden) {
    buildHistory();   // the drawer is open: show the new session straight away
  }
}

// Turns minutes into friendly text: 50 -> "50 min", 125 -> "2 h 5 min"
function formatMinutes(minutes) {
  if (minutes < 60) {
    return minutes + " min";
  }
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours + " h" + (rest > 0 ? " " + rest + " min" : "");
}

// The day N days ago, written like todayString(): "2026-12-10"
function dayStringDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

// "Today", "Yesterday", or a date like "Wed 9 Dec"
function dayTitle(day) {
  const ago = daysSince(day);
  if (ago === 0) return "Today";
  if (ago === 1) return "Yesterday";
  return new Date(day + "T00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

// Makes text safe to put inside HTML (so a task like "<b>" shows as typed)
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// NEW (2026-12-12): how long a saved session was. Entries saved before timer settings
// existed were all 25 minutes long.
function sessionMinutes(session) {
  return typeof session.minutes === "number" ? session.minutes : STANDARD_MINUTES;
}

function buildHistory() {
  const history = data.history;

  // --- 1. The three totals ---
  const today = history.filter(s => s.day === todayString());
  const week = history.filter(s => daysSince(s.day) < 7);
  // CHANGED (2026-12-12): sessions can be any length now, so this adds up each one's real minutes
  // (an entry without a length counts as 25, the only length there used to be)
  const sum = list => list.reduce((total, s) => total + sessionMinutes(s), 0);
  historyStats.innerHTML = `
    <div class="history-stat"><b>${today.length}</b><span>today</span><small>${formatMinutes(sum(today))}</small></div>
    <div class="history-stat"><b>${week.length}</b><span>last 7 days</span><small>${formatMinutes(sum(week))}</small></div>
    <div class="history-stat"><b>${data.totalSessions}</b><span>all time</span><small>${formatMinutes(data.focusMinutes)}</small></div>`;

  // --- 2. The bar chart: sessions on each of the last 7 days ---
  const days = [];
  for (let n = 6; n >= 0; n--) {
    const day = dayStringDaysAgo(n);
    const onDay = history.filter(s => s.day === day);
    days.push({ day: day, count: onDay.length, minutes: sum(onDay) });   // CHANGED (2026-12-12): + minutes
  }
  const most = Math.max(1, ...days.map(d => d.count));   // the tallest bar
  historyChart.innerHTML = days.map(function (d) {
    const label = new Date(d.day + "T00:00").toLocaleDateString(undefined, { weekday: "short" });
    const isToday = d.day === todayString();
    const tip = dayTitle(d.day) + ": " + d.count + (d.count === 1 ? " session" : " sessions")
      + " · " + formatMinutes(d.minutes);   // CHANGED (2026-12-12): real minutes
    // --h is the bar's height as a fraction of the tallest one
    return `<div class="bar-col${isToday ? " today" : ""}" title="${tip}" aria-label="${tip}" role="img">
        <span class="bar-value">${isToday || d.count === most ? d.count : ""}</span>
        <div class="bar" style="--h:${d.count / most}"></div>
        <span class="bar-day">${isToday ? "Today" : label}</span>
      </div>`;
  }).join("");

  // --- 3. Every session, grouped by day, newest first ---
  if (history.length === 0) {
    historyList.innerHTML = `<p class="history-empty">No sessions yet. Type what you're working on,
      press Start, and your finished sessions will show up here.</p>`;
    return;
  }
  let html = "";
  let currentDay = null;
  // slice() makes a copy, so sorting doesn't change the saved list itself.
  // Sort newest first: compare "day time" text like "2026-12-12 14:05" (later = bigger)
  const newestFirst = history.slice().sort((a, b) => (b.day + " " + b.time).localeCompare(a.day + " " + a.time));
  for (const s of newestFirst) {
    if (s.day !== currentDay) {
      if (currentDay !== null) {
        html += "</ul>";
      }
      currentDay = s.day;
      const sameDay = history.filter(x => x.day === s.day);
      const dayCount = sameDay.length;
      // CHANGED (2026-12-12): also shows the day's total focus time
      html += `<h3 class="history-day">${dayTitle(s.day)} <small>${dayCount} ${dayCount === 1 ? "session" : "sessions"} · ${formatMinutes(sum(sameDay))}</small></h3><ul>`;
    }
    const species = findSpecies(s.species);
    html += `<li>
        <span class="history-time">${s.time}</span>
        <span class="history-task">${s.task ? escapeHTML(s.task) : "Focus session"}</span>
        <!-- NEW (2026-12-12): how long this session was -->
        <span class="history-length">${sessionMinutes(s)} min</span>
        <span class="history-pet">with ${escapeHTML(s.name)} the ${species ? species.name : "pet"} · +${s.xp} XP</span>
      </li>`;
  }
  historyList.innerHTML = html + "</ul>";
}

historyButton.addEventListener("click", function () {
  historyDrawer.hidden = !historyDrawer.hidden;
  collection.hidden = true;   // only one drawer open at a time
  wardrobe.hidden = true;
  journalDrawer.hidden = true;   // NEW (2026-12-12): the Milestone Journal
  showOpenDrawer();
  if (!historyDrawer.hidden) {
    buildHistory();
    historyDrawer.scrollIntoView({ behavior: "smooth" });
  }
});
