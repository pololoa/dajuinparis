const totalPages = 56;
let currentPage = 1;

const bgm = document.getElementById("bgm");
const homeScreen = document.getElementById("homeScreen");
const viewerScreen = document.getElementById("viewerScreen");
const replayButton = document.getElementById("replayButton");
const pageImage = document.getElementById("pageImage");
const currentPageEl = document.getElementById("currentPage");
const totalPagesEl = document.getElementById("totalPages");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const homeButton = document.getElementById("homeButton");
const filmstrip = document.getElementById("filmstrip");
const settingsButton = document.getElementById("settingsButton");
const settingsPanel = document.getElementById("settingsPanel");
const volumeSlider = document.getElementById("volumeSlider");
const volumeValue = document.getElementById("volumeValue");
const soundButton = document.getElementById("soundButton");

totalPagesEl.textContent = String(totalPages);
bgm.volume = Number(volumeSlider.value) / 100;

function pagePath(page) {
  return `assets/pages/page-${String(page).padStart(2, "0")}.png`;
}

function tryPlayBgm() {
  if (!bgm.paused) return;
  bgm.play().catch(() => {
    soundButton.textContent = "Music ON";
  });
}

function updateSoundButton() {
  soundButton.textContent = bgm.paused ? "Music ON" : "Music OFF";
}

function renderFilmstrip() {
  const fragment = document.createDocumentFragment();

  for (let page = 1; page <= totalPages; page += 1) {
    const button = document.createElement("button");
    button.className = "thumb-button";
    button.type = "button";
    button.textContent = String(page);
    button.setAttribute("aria-label", `Go to page ${page}`);
    button.addEventListener("click", () => showPage(page));
    fragment.appendChild(button);
  }

  filmstrip.appendChild(fragment);
}

function preloadNeighbors(page) {
  [page - 1, page + 1].forEach((candidate) => {
    if (candidate < 1 || candidate > totalPages) return;
    const image = new Image();
    image.src = pagePath(candidate);
  });
}

function updateControls() {
  currentPageEl.textContent = String(currentPage);
  prevButton.disabled = currentPage === 1;
  nextButton.disabled = currentPage === totalPages;

  const buttons = filmstrip.querySelectorAll(".thumb-button");
  buttons.forEach((button, index) => {
    const active = index + 1 === currentPage;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
    if (active) {
      button.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    }
  });
}

function showPage(page) {
  const nextPage = Math.min(Math.max(page, 1), totalPages);
  if (nextPage === currentPage) return;

  currentPage = nextPage;
  pageImage.classList.remove("turning");
  void pageImage.offsetWidth;
  pageImage.src = pagePath(currentPage);
  pageImage.alt = `PDF page ${currentPage}`;
  pageImage.classList.add("turning");
  updateControls();
  preloadNeighbors(currentPage);
}

function openViewer() {
  homeScreen.classList.add("hidden");
  viewerScreen.classList.add("active");
  viewerScreen.removeAttribute("aria-hidden");
  currentPage = 1;
  pageImage.src = pagePath(currentPage);
  pageImage.alt = `PDF page ${currentPage}`;
  updateControls();
  preloadNeighbors(currentPage);
  window.location.hash = "viewer";
  tryPlayBgm();
  updateSoundButton();
}

function goHome() {
  viewerScreen.classList.remove("active");
  viewerScreen.setAttribute("aria-hidden", "true");
  homeScreen.classList.remove("hidden");
  currentPage = 1;
  pageImage.src = pagePath(currentPage);
  pageImage.alt = `PDF page ${currentPage}`;
  updateControls();
  if (window.location.hash === "#viewer") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

replayButton.addEventListener("click", openViewer);
prevButton.addEventListener("click", () => showPage(currentPage - 1));
nextButton.addEventListener("click", () => showPage(currentPage + 1));
homeButton.addEventListener("click", goHome);

settingsButton.addEventListener("click", () => {
  const isOpen = settingsPanel.classList.toggle("open");
  settingsButton.setAttribute("aria-expanded", String(isOpen));
});

volumeSlider.addEventListener("input", () => {
  const value = Number(volumeSlider.value);
  bgm.volume = value / 100;
  volumeValue.textContent = `${value}%`;
  if (value > 0 && bgm.paused) {
    tryPlayBgm();
  }
});

soundButton.addEventListener("click", () => {
  if (bgm.paused) {
    tryPlayBgm();
  } else {
    bgm.pause();
  }
  updateSoundButton();
});

document.addEventListener("keydown", (event) => {
  if (!viewerScreen.classList.contains("active")) return;
  if (event.key === "ArrowLeft") showPage(currentPage - 1);
  if (event.key === "ArrowRight") showPage(currentPage + 1);
});

document.addEventListener("pointerdown", () => {
  tryPlayBgm();
  updateSoundButton();
}, { once: true });

pageImage.addEventListener("animationend", () => {
  pageImage.classList.remove("turning");
});

bgm.addEventListener("play", updateSoundButton);
bgm.addEventListener("pause", updateSoundButton);

renderFilmstrip();
updateControls();
preloadNeighbors(currentPage);
if (window.location.hash === "#viewer") {
  openViewer();
}
tryPlayBgm();
updateSoundButton();
