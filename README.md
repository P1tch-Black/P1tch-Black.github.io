# Dave John Ferras · Portfolio

> Personal portfolio of a **Computer Engineering student** at Lyceum of the Philippines University – Davao.

## 👋 About

I'm a 2nd-year Computer Engineering student who likes building tools that make complicated things easier to see, from algorithm visualizers to circuits on a breadboard. I also work remotely as a virtual assistant handling loan records and reports.

## 🛠️ Skills

| Area | Skills |
|---|---|
| Programming | Python, Java (OOP, JavaFX), Data Structures & Algorithms, HTML/CSS, SQL (basic) |
| Data | Excel / Google Sheets, Statistics, Numerical Methods, Reporting |
| Hardware | Circuit building & testing, breadboarding, multimeter use |
| Tools | VS Code, NetBeans, Git & GitHub, Flet, Maven, Canva, FigJam |

## 📂 Projects

- **[AlgoLens](https://github.com/P1tch-Black/Algo_Visualizer):** an interactive data structures and algorithms visualizer built with Python and Flet (DSA Final Project)
- **Laboratory Inventory Tracking System:** a web system for tracking campus lab equipment (Software Design, in planning)
- **Variable Regulated DC Power Supply:** an adjustable LM317-based supply built on a breadboard (Electric Circuits)
- **Root-Finding & Error Analysis Toolkit:** bisection and false position in Python and Excel (Numerical Methods)
- **JavaFX Login Interface:** a modern login screen with FXML, CSS and Maven
- **Loan Management System:** a TypeScript web app for managing a small lending business's loans

## 🌐 Live site

**[p1tch-black.github.io](https://p1tch-black.github.io)**, hosted with GitHub Pages.

## 🧱 Built with

- **HTML** for the content and sections
- **CSS** for the layout, the Dusk gradient palette (rose to purple) and responsive design
- **JavaScript** for the effects:
  - a hero intro that slides in the headline, opens the arched photo and counts up the stats
  - an animated dot wave in the hero, in the palette's colors
  - a live bubble sort preview on the AlgoLens card
  - a live Davao City clock
  - a magnetic cursor: buttons lean toward the pointer
  - soft fade-ins on scroll and filling skill bars

Fonts: Anton, Instrument Serif and Inter from Google Fonts. No frameworks or build tools. The cursor effect only runs on devices with a mouse, and every animation turns off for visitors who have "reduce motion" switched on.

### Changing the look

Two settings at the top of `index.html` control the style:

```html
<html lang="en" data-palette="dusk" data-cursor="magnetic">
```

- `data-palette`: `dusk`, `aurora`, `sunset` or `emerald`. Remove it for the blue Ocean palette.
- `data-cursor`: `magnetic`, `ring`, `label`, `blend`, `crosshair`, `glow`, `trail`, `ribbon`, `constellation`, `pixel` or `none`

## 📁 Project structure

```
P1tch-Black.github.io/
├── index.html                  # Page content
├── css/
│   └── style.css               # Styles, palettes and animations
├── js/
│   ├── script.js               # Hero intro, wave, sorter, clock, scroll effects
│   └── cursor.js               # Cursor effects
├── images/
│   ├── dave-john-ferras.webp   # Profile photo
│   ├── wave-navy.webp          # Wave texture for the dark panels
│   └── og-preview.jpg          # Link preview image
└── README.md
```

## 🏷️ Versions

- **v2.0:** redesign with a centered hero, Dusk gradient palette and magnetic cursor
- **v1.0:** first version, dark theme with crimson accents

## 🚀 Run it locally

Download or clone the repo, then open `index.html` in any browser.

## 📬 Contact

- Email: davejohnferras@gmail.com
- GitHub: [P1tch-Black](https://github.com/P1tch-Black)
- LinkedIn: [daveferras](https://www.linkedin.com/in/daveferras/)

---

<sub>Made for the Research Portfolio Requirements lab · LPU Davao</sub>