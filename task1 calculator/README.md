# 🧮 Streamlit Calculator

A sleek, dark-themed calculator built with Streamlit + HTML/CSS/JS.

---

## Folder Structure

```
streamlit-calculator/
├── app.py           ← Streamlit entry point
├── index.html       ← Calculator markup
├── style.css        ← All styling (dark + light themes)
├── script.js        ← Calculator logic & interactivity
├── requirements.txt ← Python dependencies
└── README.md        ← You are here
```

---

## How to Run (Step by Step)

### 1. Make sure Python is installed
```bash
python --version   # should be 3.8 or higher
```

### 2. (Optional) Create a virtual environment
```bash
python -m venv venv

# Activate on macOS / Linux:
source venv/bin/activate

# Activate on Windows:
venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Navigate to the project folder
```bash
cd streamlit-calculator
```

### 5. Run the app
```bash
streamlit run app.py
```

### 6. Open in browser
Streamlit will automatically open `http://localhost:8501` in your default browser.  
If it doesn't, copy-paste that URL manually.

---

## Features

| Feature | Detail |
|---|---|
| Arithmetic | `+` `−` `×` `÷` |
| Extras | `%` percentage, `.` decimal, `±` negate |
| Edit | `C` clear all, `⌫` backspace |
| History | Last 20 calculations, click to re-use |
| Dark / Light | Toggle via ☀️ button top-right |
| Keyboard | Full keyboard support (digits, operators, Enter, Backspace, Esc) |
| Sound | Subtle Web Audio click tones (no files needed) |
| Mobile | Responsive layout down to 320 px |

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0`–`9` | Digit input |
| `.` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `%` | Percent |
| `Enter` or `=` | Equals |
| `Backspace` | Delete last digit |
| `Escape` or `c` | Clear all |

---

## How It Works

`app.py` reads the three front-end files, injects the CSS and JS directly into the
HTML template (replacing the `/* __INJECT_CSS__ */` and `// __INJECT_JS__` tokens),
then passes the combined HTML string to Streamlit's `components.v1.html()` renderer.
This keeps the project beginner-friendly — no build step, no npm, just one
`streamlit run` command.
