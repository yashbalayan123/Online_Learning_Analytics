const state = {
  users: [],
  sessions: [],
  activeSessionId: null,
  selectedAnalyticsUserId: null,
};

const userForm = document.getElementById("user-form");
const sessionForm = document.getElementById("session-form");
const sessionUserSelect = document.getElementById("session-user");
const analyticsUserSelect = document.getElementById("analytics-user");
const endSessionButton = document.getElementById("end-session-button");
const activeSessionText = document.getElementById("active-session-text");
const toast = document.getElementById("toast");

const elements = {
  metricTotal: document.getElementById("metric-total"),
  metricAverage: document.getElementById("metric-average"),
  metricProductivity: document.getElementById("metric-productivity"),
  metricSessions: document.getElementById("metric-sessions"),
  metricStreak: document.getElementById("metric-streak"),
  metricTopTopic: document.getElementById("metric-top-topic"),
  metricRecommendation: document.getElementById("metric-recommendation"),
  heroStreak: document.getElementById("hero-streak"),
  heroTopic: document.getElementById("hero-topic"),
  topicBreakdown: document.getElementById("topic-breakdown"),
  courseBreakdown: document.getElementById("course-breakdown"),
  sessionList: document.getElementById("session-list"),
};

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed." }));
    throw new Error(error.detail || "Request failed.");
  }

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json") ? response.json() : null;
}

function formatMinutes(minutes) {
  return `${Number(minutes || 0).toFixed(1)} min`;
}

function formatDate(value) {
  if (!value) {
    return "In progress";
  }
  return new Date(value).toLocaleString();
}

function renderUserOptions() {
  const options = ['<option value="">Select a user</option>']
    .concat(
      state.users.map(
        (user) => `<option value="${user.id}">${user.name} (${user.email})</option>`,
      ),
    )
    .join("");

  sessionUserSelect.innerHTML = options;
  analyticsUserSelect.innerHTML = options;

  if (state.selectedAnalyticsUserId) {
    analyticsUserSelect.value = String(state.selectedAnalyticsUserId);
  }
}

function renderBarList(container, items, key) {
  if (!items.length) {
    container.className = "bar-list empty-state";
    container.textContent = "No analytics yet.";
    return;
  }

  const maxValue = Math.max(...items.map((item) => item.total_minutes), 1);
  container.className = "bar-list";
  container.innerHTML = items
    .map((item) => {
      const width = Math.max((item.total_minutes / maxValue) * 100, 8);
      return `
        <article class="bar-row">
          <header>
            <strong>${item[key]}</strong>
            <span>${formatMinutes(item.total_minutes)}</span>
          </header>
          <div class="bar-track">
            <div class="bar-fill" style="width:${width}%"></div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSessions() {
  if (!state.sessions.length) {
    elements.sessionList.className = "session-list empty-state";
    elements.sessionList.textContent = "No sessions tracked yet.";
    return;
  }

  elements.sessionList.className = "session-list";
  elements.sessionList.innerHTML = state.sessions
    .map(
      (session) => `
        <article class="session-row">
          <div>
            <span>Topic</span>
            <strong>${session.topic}</strong>
          </div>
          <div>
            <span>Course</span>
            <strong>${session.course}</strong>
          </div>
          <div>
            <span>Activity</span>
            <strong>${session.activity_type}</strong>
          </div>
          <div>
            <span>Started</span>
            <strong>${formatDate(session.start_time)}</strong>
          </div>
          <div class="session-status ${session.status}">${session.status}</div>
        </article>
      `,
    )
    .join("");

  const activeSession = state.sessions.find((session) => session.status === "active");
  state.activeSessionId = activeSession ? activeSession.id : null;
  activeSessionText.textContent = activeSession
    ? `${activeSession.course} • ${activeSession.topic}`
    : "No session running";
  endSessionButton.disabled = !activeSession;
}

function recommendationFromAnalytics(data) {
  if (!data.sessions_completed) {
    return "Start with a 30-minute focused session to build your first trendline.";
  }
  if (data.productivity_score < 50) {
    return `Shorten study blocks and revisit ${data.top_topic || "your strongest topic"} with active practice.`;
  }
  return `Keep momentum on ${data.top_topic || "your current topic"} during your highest-focus window.`;
}

function renderAnalytics(data) {
  elements.metricTotal.textContent = formatMinutes(data.total_learning_minutes);
  elements.metricAverage.textContent = formatMinutes(data.average_session_minutes);
  elements.metricProductivity.textContent = `${data.productivity_score}`;
  elements.metricSessions.textContent = `${data.sessions_completed}`;
  elements.metricStreak.textContent = `${data.study_streak_days} days`;
  elements.metricTopTopic.textContent = data.top_topic || "No data";
  elements.heroStreak.textContent = `${data.study_streak_days} days`;
  elements.heroTopic.textContent = data.top_topic || "No data";
  elements.metricRecommendation.textContent = recommendationFromAnalytics(data);
  renderBarList(elements.topicBreakdown, data.topic_breakdown, "topic");
  renderBarList(elements.courseBreakdown, data.course_breakdown, "course");
}

function resetAnalytics() {
  renderAnalytics({
    total_learning_minutes: 0,
    average_session_minutes: 0,
    sessions_completed: 0,
    productivity_score: 0,
    study_streak_days: 0,
    top_topic: null,
    topic_breakdown: [],
    course_breakdown: [],
  });
}

async function loadUsers() {
  state.users = await api("/users/");
  renderUserOptions();
}

async function loadSessions(userId = null) {
  const query = userId ? `?user_id=${userId}` : "";
  state.sessions = await api(`/sessions/${query}`);
  renderSessions();
}

async function loadAnalytics(userId) {
  if (!userId) {
    resetAnalytics();
    return;
  }
  const data = await api(`/analytics/${userId}`);
  renderAnalytics(data);
}

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    name: document.getElementById("user-name").value.trim(),
    email: document.getElementById("user-email").value.trim(),
  };

  try {
    const user = await api("/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    userForm.reset();
    showToast(`Learner created: ${user.name}`);
    await loadUsers();
    state.selectedAnalyticsUserId = user.id;
    analyticsUserSelect.value = String(user.id);
    sessionUserSelect.value = String(user.id);
    await loadAnalytics(user.id);
  } catch (error) {
    showToast(error.message);
  }
});

sessionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    user_id: Number(sessionUserSelect.value),
    course: document.getElementById("session-course").value.trim(),
    topic: document.getElementById("session-topic").value.trim(),
    activity_type: document.getElementById("session-activity").value,
  };

  try {
    await api("/sessions/start", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    sessionForm.reset();
    sessionUserSelect.value = String(payload.user_id);
    showToast("Learning session started.");
    await loadSessions(state.selectedAnalyticsUserId || payload.user_id);
    if (state.selectedAnalyticsUserId === payload.user_id) {
      await loadAnalytics(payload.user_id);
    }
  } catch (error) {
    showToast(error.message);
  }
});

endSessionButton.addEventListener("click", async () => {
  if (!state.activeSessionId) {
    return;
  }

  try {
    await api(`/sessions/${state.activeSessionId}/end`, {
      method: "POST",
      body: JSON.stringify({}),
    });
    showToast("Learning session completed.");
    const currentUserId = Number(analyticsUserSelect.value) || state.selectedAnalyticsUserId;
    await loadSessions(currentUserId || null);
    if (currentUserId) {
      await loadAnalytics(currentUserId);
    }
  } catch (error) {
    showToast(error.message);
  }
});

analyticsUserSelect.addEventListener("change", async (event) => {
  const userId = Number(event.target.value) || null;
  state.selectedAnalyticsUserId = userId;
  await loadSessions(userId);
  await loadAnalytics(userId);
});

async function init() {
  resetAnalytics();
  try {
    await loadUsers();
    await loadSessions();
    if (state.users.length) {
      const firstUserId = state.users[0].id;
      state.selectedAnalyticsUserId = firstUserId;
      analyticsUserSelect.value = String(firstUserId);
      sessionUserSelect.value = String(firstUserId);
      await loadSessions(firstUserId);
      await loadAnalytics(firstUserId);
    }
  } catch (error) {
    showToast(error.message);
  }
}

init();
