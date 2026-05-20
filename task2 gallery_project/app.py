# =============================================
# IMAGE GALLERY - app.py
# Streamlit app that embeds our HTML/CSS/JS
# gallery using components.html()
# =============================================

import streamlit as st
import os

# ── Page configuration ──────────────────────
st.set_page_config(
    page_title="📸 Image Gallery",
    page_icon="🖼️",
    layout="wide",                  # use the full browser width
    initial_sidebar_state="collapsed"
)

# ── Hide default Streamlit chrome ───────────
# (hamburger menu, footer, header bar)
st.markdown("""
    <style>
        /* Remove top padding so gallery fills the page */
        .block-container { padding-top: 0 !important; padding-bottom: 0 !important; }
        header { visibility: hidden; }
        footer { visibility: hidden; }
        #MainMenu { visibility: hidden; }
    </style>
""", unsafe_allow_html=True)


# ── Load HTML, CSS, and JS files ─────────────
def load_file(filename: str) -> str:
    """Read a file and return its contents as a string."""
    base_dir = os.path.dirname(__file__)
    filepath = os.path.join(base_dir, filename)
    with open(filepath, "r", encoding="utf-8") as f:
        return f.read()


html_content = load_file("index.html")
css_content  = load_file("style.css")
js_content   = load_file("script.js")


# ── Combine into one self-contained HTML blob ──
# We inline <style> and <script> tags so
# components.html() gets everything in one string.
combined_html = f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Image Gallery</title>

  <!-- Google Fonts (loaded inline so no external .css needed) -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />

  <!-- Inlined CSS -->
  <style>
    {css_content}
  </style>
</head>
<body>

  <!-- ─── GALLERY WRAPPER ─── -->
  <div class="gallery-wrapper">

    <div class="gallery-header">
      <h1>Photo <span>Gallery</span></h1>
      <button class="dark-toggle" id="dark-toggle" aria-label="Toggle dark mode">
        <span class="toggle-icon" id="toggle-icon">🌙</span>
        <span id="toggle-label">Dark Mode</span>
      </button>
    </div>

    <!-- Filter buttons -->
    <div class="filter-bar" role="group" aria-label="Filter by category">
      <button class="filter-btn active" data-filter="all">🌐 All</button>
      <button class="filter-btn" data-filter="nature">🌿 Nature</button>
      <button class="filter-btn" data-filter="animals">🦁 Animals</button>
      <button class="filter-btn" data-filter="cars">🚗 Cars</button>
      <button class="filter-btn" data-filter="cities">🏙️ Cities</button>
    </div>

    <p class="gallery-meta" id="gallery-meta">Loading images…</p>
    <div class="gallery-grid" id="gallery-grid" role="list"></div>
    <div class="empty-state" id="empty-state">
      <div class="icon">🔍</div>
      <p>No images found in this category.</p>
    </div>
  </div>

  <!-- ─── LIGHTBOX ─── -->
  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true">
    <div class="lightbox-content">
      <button class="lightbox-close" id="lb-close" aria-label="Close">✕</button>
      <button class="nav-btn nav-prev" id="lb-prev" aria-label="Previous">&#8592;</button>
      <div class="lightbox-img-wrap">
        <img id="lb-img" src="" alt="" />
      </div>
      <button class="nav-btn nav-next" id="lb-next" aria-label="Next">&#8594;</button>
      <div class="lightbox-caption">
        <h3 id="lb-title"></h3>
        <p  id="lb-desc"></p>
        <p  class="lightbox-counter" id="lb-counter"></p>
      </div>
    </div>
    <div class="keyboard-hint">← → to navigate &nbsp;|&nbsp; ESC to close</div>
  </div>

  <!-- Inlined JS -->
  <script>
    {js_content}
  </script>
</body>
</html>
"""

# ── Render inside Streamlit ──────────────────
# height is set tall enough to show the full gallery without inner scroll.
# scrolling=True lets the page scroll naturally.
st.components.v1.html(
    combined_html,
    height=900,    # Adjust this if your gallery needs more/less space
    scrolling=True
)
