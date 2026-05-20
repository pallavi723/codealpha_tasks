"""
app.py — Streamlit Calculator App
Embeds the HTML/CSS/JS calculator inside Streamlit using components.html
"""

import streamlit as st
from pathlib import Path

# ── Page configuration ──────────────────────────────────────────────────────
st.set_page_config(
    page_title="Calculator",
    page_icon="🧮",
    layout="centered",
    initial_sidebar_state="collapsed",
)

# ── Load external files ──────────────────────────────────────────────────────
def load_file(path: str) -> str:
    """Read a text file and return its contents."""
    return Path(path).read_text(encoding="utf-8")

html_content = load_file("index.html")
css_content  = load_file("style.css")
js_content   = load_file("script.js")

# ── Inject CSS and JS into the HTML template ─────────────────────────────────
# Replace placeholder tokens that index.html exposes
full_page = (
    html_content
    .replace("/* __INJECT_CSS__ */", css_content)
    .replace("// __INJECT_JS__", js_content)
)

# ── Hide Streamlit chrome so only the calculator shows ───────────────────────
hide_streamlit_style = """
<style>
    #MainMenu, header, footer { visibility: hidden; }
    .block-container { padding: 0 !important; }
    iframe { border: none !important; }
</style>
"""
st.markdown(hide_streamlit_style, unsafe_allow_html=True)

# ── Render the calculator ─────────────────────────────────────────────────────
# height is generous so the calculator + history panel fit without scrollbars
st.components.v1.html(full_page, height=780, scrolling=False)
