/* =============================================
   IMAGE GALLERY - script.js
   Handles: filters, lightbox, navigation,
   dark mode, keyboard support
   ============================================= */

// ─── 1. DATA ────────────────────────────────
// Each image object: src, title, description, category
// Using high-quality Unsplash placeholder URLs
const galleryData = [
  // Nature
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
    title: "Mountain Sunrise",
    desc: "Golden light spills over misty peaks",
    category: "nature"
  },
  {
    src: "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=800&q=80",
    title: "Autumn Forest",
    desc: "A walk through amber and gold",
    category: "nature"
  },
  {
    src: "https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80",
    title: "Waterfall Cascade",
    desc: "Crystal water over mossy rocks",
    category: "nature"
  },
  {
    src: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80",
    title: "Rolling Hills",
    desc: "Endless green under open skies",
    category: "nature"
  },

  // Animals
  {
    src: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=800&q=80",
    title: "Arctic Fox",
    desc: "Pure white against the snow",
    category: "animals"
  },
  {
    src: "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=800&q=80",
    title: "Golden Eagle",
    desc: "Master of mountain skies",
    category: "animals"
  },
  {
    src: "https://images.unsplash.com/photo-1502519144081-acca18599776?w=800&q=80",
    title: "Bengal Tiger",
    desc: "Stripes of power and grace",
    category: "animals"
  },
  {
    src: "https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800&q=80",
    title: "Penguin Colony",
    desc: "Social life on the ice shelf",
    category: "animals"
  },

  // Cars
  {
    src: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80",
    title: "Classic Roadster",
    desc: "Timeless curves on open roads",
    category: "cars"
  },
  {
    src: "https://images.unsplash.com/photo-1562911791-c7a97b729ec5?w=800&q=80",
    title: "Supercar Detail",
    desc: "Engineering as pure art form",
    category: "cars"
  },
  {
    src: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80",
    title: "Night Drive",
    desc: "Headlights carving through darkness",
    category: "cars"
  },
  {
    src: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80",
    title: "Desert Rally",
    desc: "Speed across golden sands",
    category: "cars"
  },

  // Cities
  {
    src: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
    title: "City at Dusk",
    desc: "When the skyline catches fire",
    category: "cities"
  },
  {
    src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80",
    title: "Rainy Streets",
    desc: "Reflections on wet cobblestones",
    category: "cities"
  },
  {
    src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&q=80",
    title: "Neon Alley",
    desc: "A pulse of colour after midnight",
    category: "cities"
  },
  {
    src: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
    title: "Rooftop View",
    desc: "Looking down at a living map",
    category: "cities"
  },
];

// ─── 2. STATE ───────────────────────────────
let currentFilter   = "all";   // currently active filter
let activeImages    = [];      // filtered gallery items
let lightboxIndex   = 0;       // which image is open in lightbox
let isDarkMode      = false;   // dark mode state

// ─── 3. DOM REFERENCES ─────────────────────
const galleryGrid   = document.getElementById("gallery-grid");
const filterBtns    = document.querySelectorAll(".filter-btn");
const galleryMeta   = document.getElementById("gallery-meta");
const emptyState    = document.getElementById("empty-state");

// Lightbox elements
const lightbox      = document.getElementById("lightbox");
const lbImg         = document.getElementById("lb-img");
const lbTitle       = document.getElementById("lb-title");
const lbDesc        = document.getElementById("lb-desc");
const lbCounter     = document.getElementById("lb-counter");
const lbClose       = document.getElementById("lb-close");
const lbPrev        = document.getElementById("lb-prev");
const lbNext        = document.getElementById("lb-next");

// Dark mode
const darkToggle    = document.getElementById("dark-toggle");
const toggleLabel   = document.getElementById("toggle-label");
const toggleIcon    = document.getElementById("toggle-icon");

// ─── 4. RENDER GALLERY ─────────────────────
function renderGallery() {
  galleryGrid.innerHTML = "";  // clear existing cards

  // Filter images based on current category
  activeImages = galleryData.filter(img =>
    currentFilter === "all" || img.category === currentFilter
  );

  // Update image count
  galleryMeta.innerHTML = `Showing <strong>${activeImages.length}</strong> of ${galleryData.length} images`;

  // Show/hide empty state
  if (activeImages.length === 0) {
    emptyState.classList.add("visible");
    return;
  }
  emptyState.classList.remove("visible");

  // Build each card
  activeImages.forEach((img, index) => {
    const card = document.createElement("div");
    card.className = "gallery-card";
    card.setAttribute("data-index", index);
    card.setAttribute("tabindex", "0");       // keyboard focusable
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${img.title}`);

    card.innerHTML = `
      <div class="img-wrap">
        <img src="${img.src}" alt="${img.title}" loading="lazy" />
        <div class="img-overlay">
          <span class="overlay-icon">
            <!-- Expand icon -->
            <svg viewBox="0 0 24 24" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5"/>
            </svg>
            View Full
          </span>
        </div>
        <span class="category-badge">${img.category}</span>
      </div>
      <div class="card-caption">
        <h3>${img.title}</h3>
        <p>${img.desc}</p>
      </div>
    `;

    // Click → open lightbox
    card.addEventListener("click", () => openLightbox(index));

    // Keyboard Enter/Space → open lightbox
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(index);
      }
    });

    galleryGrid.appendChild(card);
  });
}

// ─── 5. FILTER LOGIC ───────────────────────
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    // Update active state on buttons
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    currentFilter = btn.getAttribute("data-filter");
    renderGallery();
  });
});

// ─── 6. LIGHTBOX ───────────────────────────

/** Open lightbox at given index in activeImages */
function openLightbox(index) {
  lightboxIndex = index;
  updateLightboxContent();

  lightbox.classList.add("active");
  document.body.style.overflow = "hidden";  // prevent background scroll
}

/** Close the lightbox */
function closeLightbox() {
  lightbox.classList.remove("active");
  document.body.style.overflow = "";
}

/** Update lightbox image/caption for current index */
function updateLightboxContent() {
  const img = activeImages[lightboxIndex];

  // Fade out, swap src, fade in
  lbImg.classList.add("switching");
  setTimeout(() => {
    lbImg.src     = img.src;
    lbImg.alt     = img.title;
    lbTitle.textContent = img.title;
    lbDesc.textContent  = img.desc;
    lbCounter.textContent = `${lightboxIndex + 1} / ${activeImages.length}`;
    lbImg.classList.remove("switching");
  }, 220);
}

/** Go to previous image (wraps around) */
function prevImage() {
  lightboxIndex = (lightboxIndex - 1 + activeImages.length) % activeImages.length;
  updateLightboxContent();
}

/** Go to next image (wraps around) */
function nextImage() {
  lightboxIndex = (lightboxIndex + 1) % activeImages.length;
  updateLightboxContent();
}

// Button listeners
lbClose.addEventListener("click", closeLightbox);
lbPrev.addEventListener("click",  prevImage);
lbNext.addEventListener("click",  nextImage);

// Click outside the image to close
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

// ─── 7. KEYBOARD NAVIGATION ─────────────────
document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("active")) return;

  if (e.key === "ArrowLeft"  || e.key === "a") prevImage();
  if (e.key === "ArrowRight" || e.key === "d") nextImage();
  if (e.key === "Escape")                       closeLightbox();
});

// ─── 8. DARK MODE TOGGLE ────────────────────
darkToggle.addEventListener("click", () => {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle("dark-mode", isDarkMode);

  // Update button label & icon
  toggleIcon.textContent  = isDarkMode ? "☀️" : "🌙";
  toggleLabel.textContent = isDarkMode ? "Light Mode" : "Dark Mode";

  // Save preference in localStorage
  localStorage.setItem("gallery-dark-mode", isDarkMode ? "1" : "0");
});

// Restore dark mode preference on load
if (localStorage.getItem("gallery-dark-mode") === "1") {
  isDarkMode = true;
  document.body.classList.add("dark-mode");
  toggleIcon.textContent  = "☀️";
  toggleLabel.textContent = "Light Mode";
}

// ─── 9. INITIALISE ──────────────────────────
renderGallery();
