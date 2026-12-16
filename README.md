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
- **CSS** for the layout, the Dusk gradient palette (rose to purple), light/dark mode and responsive design
- **JavaScript** for the effects:
  - a hero with a statement headline and a hanging ID badge you can drag to swing, tap to flip and tilt (with a holographic shine)
  - an interactive dot wave in the hero, plus quieter waves behind the other sections
  - a light/dark mode switch that remembers your choice
  - live previews on every project card (bubble sort, voltage sweep, root-finding, login form, loan balance)
  - a live Davao clock with a sun/moon arc
  - a custom magnetic cursor
  - scroll effects: title wipes, words that light up, a timeline rail, skill bars with glow
  - a reactive dot field and particle burst in the contact section, and a back-to-top ring
  - a first-visit preloader that scans an ID badge (once per visit)

Fonts: Anton, Instrument Serif, Inter and JetBrains Mono from Google Fonts. No frameworks or build tools. The cursor only runs on devices with a mouse, and every animation stops for visitors who have "reduce motion" switched on.

### Changing the look

Settings at the top of `index.html`:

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
│   └── style.css               # Styles, palettes, dark mode and animations
├── js/
│   ├── script.js               # Nav, counters, project previews, clock, copy email
│   ├── hero.js                 # Theme switch, hero wave, hanging ID badge
│   ├── extras.js               # Section effects, contact dots, back-to-top
│   ├── waves.js                # Quiet background waves for the sections
│   └── cursor.js               # Cursor effects
├── images/
│   ├── dave-john-ferras.webp   # Profile photo
│   ├── wave-navy.webp          # Wave texture for the dark panels
│   ├── og-preview.jpg          # Link preview image
│   ├── favicon.svg             # Tab icon
│   ├── favicon-32.png          # Tab icon (PNG fallback)
│   └── apple-touch-icon.png    # Home-screen icon for iPhone
├── favicon.ico                 # Tab icon for older browsers
└── README.md
```

## 🏷️ Versions

- **v3.0:** ID badge hero, light/dark mode, section effects, background waves, badge-scan preloader, favicon and new link preview
- **v2.0:** centered hero, Dusk gradient palette, magnetic cursor
- **v1.0:** first version, dark theme with crimson accents

## 🚀 Run it locally

Download or clone the repo, then open `index.html` in any browser.

## 📬 Contact

- Email: davejohnferras@gmail.com
- GitHub: [P1tch-Black](https://github.com/P1tch-Black)
- LinkedIn: [daveferras](https://www.linkedin.com/in/daveferras/)

---

<sub>Made for the Research Portfolio Requirements lab · LPU Davao</sub>