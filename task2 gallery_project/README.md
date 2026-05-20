# 📸 Image Gallery — Streamlit + HTML/CSS/JS

A modern, fully responsive image gallery built with vanilla HTML, CSS, and JavaScript, embedded inside a Streamlit app using `components.html()`.

---

## ✨ Features

| Feature | Detail |
|---|---|
| 🖼️ Grid layout | Responsive CSS Grid, fills any screen size |
| 🔍 Lightbox | Fullscreen image preview with smooth animation |
| ⬅️➡️ Navigation | Prev / Next buttons in lightbox |
| 🗂️ Filters | All · Nature · Animals · Cars · Cities |
| 🌙 Dark mode | Toggle with preference saved in localStorage |
| ⌨️ Keyboard | ← → to navigate, ESC to close |
| 📱 Responsive | Mobile (1–2 col), tablet (2–3 col), desktop (4 col) |
| 💫 Animations | Staggered fade-in, hover zoom, smooth transitions |
| 🏷️ Captions | Title + description below each image |

---

## 📁 Folder Structure

```
gallery_project/
├── app.py           # Streamlit entry point
├── index.html       # Gallery HTML structure
├── style.css        # All styles (light + dark mode)
├── script.js        # Filters, lightbox, keyboard support
├── images/          # (optional) local images go here
├── requirements.txt # Python dependencies
└── README.md        # This file
```

---

## 🚀 Quick Start

### 1. Clone or copy the project folder

```bash
cd gallery_project
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the app

```bash
streamlit run app.py
```

The gallery opens automatically in your browser at `http://localhost:8501`.

---

## 🖼️ Using Local Images

By default the gallery loads images from Unsplash (CDN URLs in `script.js`).  
To use **your own images**:

1. Drop image files into the `images/` folder.
2. Open `script.js` and edit the `galleryData` array:

```js
const galleryData = [
  {
    src: "images/my-photo.jpg",   // relative path
    title: "My Photo",
    desc: "A short description",
    category: "nature"            // must match a filter-btn data-filter value
  },
  // ...
];
```

> **Note:** Streamlit's `components.html()` runs in an iframe so local file paths  
> won't resolve. Serve local images via Streamlit's static file feature or use  
> base64-encoded data URIs for small images.

---

## 🎨 Customisation Tips

### Add a new category

1. **`index.html`** — add a filter button:
   ```html
   <button class="filter-btn" data-filter="food">🍕 Food</button>
   ```
2. **`script.js`** — add images with `category: "food"` to `galleryData`.

### Change the colour accent

Edit the `--accent` CSS variable in `style.css`:
```css
:root {
  --accent: #c9773a;   /* change to any colour you like */
}
```

### Adjust the grid column size

Change `minmax(280px, 1fr)` in `.gallery-grid` inside `style.css`:
```css
.gallery-grid {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
```

---

## 🛠️ Tech Stack

- **Python 3.8+**
- **Streamlit** — web app framework
- **HTML5 / CSS3 / Vanilla JS** — gallery UI
- **Google Fonts** — Playfair Display + DM Sans
- **Unsplash** — placeholder images (free)

---

## 📄 Licence

MIT — free to use and modify.
