# Can You Find Pi by Throwing Random Dots?

An interactive web page (an "explorable") that lets you discover the number pi
using nothing but randomness. It's available in English and Turkish, with light
and dark modes.

## Why I made this

I came across the **Hack Club Explorables Challenge**, a competition for teenagers
to build interactive web pages that teach an idea by letting people play with it
instead of just reading about it. I liked that right away. When I study math, the
things I actually remember are the ones I could try out myself. So I decided to
take part.

Choosing a topic took a while. I wanted something that sounds almost impossible at
first but becomes obvious once you see it happen. Then I remembered the Monte Carlo
method: throw dots at random into a square, count how many land inside a circle,
and pi appears. When I first heard about it, it felt like a magic trick. How can
pure chance give you one of the most exact numbers in mathematics?

I also wanted to go a bit further than "look, it works". The more interesting
question is *how well* it works. Why does the estimate wobble so much at first? Why
do you need so many dots to get only a few correct digits? Answering that connects
the idea to real statistics: the Law of Large Numbers, sample proportions and
sampling distributions. Building this page made me understand those ideas much
better than reading about them did, and I hope it does the same for anyone who
plays with it.

## What's on the page

1. **Throw some dots.** Throw random dots onto a square with a circle inside and
   watch the pi estimate change with every throw.
2. **Why does counting dots give pi?** A short explanation using the areas of the
   square and the circle, plus where the name "Monte Carlo" comes from.
3. **Why do more dots help?** A live chart of your estimate against the number of
   dots. A shaded band shows how slowly the error shrinks (like 1/√n).
4. **Challenge.** Guess how many dots it takes to get pi right to two decimal
   places, then run hundreds of simulated trials to see if you were right.

## How the code works

The project is plain **HTML, CSS and JavaScript**. There are no frameworks, no
libraries and no build step, so you can open `index.html` and it just works.

| File | What it does |
|------|--------------|
| `index.html` | The structure of the page: the text, buttons, sliders and the `<canvas>` elements the drawings go on. |
| `style.css` | All the styling: colors, layout, the cards and the dark mode. Colors are CSS variables, so switching the theme just swaps those values. |
| `script.js` | The logic and the drawings. |
| `lang.js` | The Turkish translation and the text the script builds while the page runs. |

Inside `script.js` there are three parts:

- **The math.** Small functions that do the actual work. `randomPoint()` picks a
  random spot, `isInside()` checks whether it's inside the circle,
  `estimatePi()` computes `4 × inside ÷ total`, and `runTrials()` repeats the
  whole experiment many times for the challenge.
- **The drawing.** Everything visual is drawn by code on an HTML canvas: the board
  with the dots, the convergence chart and the histogram. There are no images.
- **The wiring.** Event listeners connect the buttons and sliders to the math and
  redraw the page. They also handle the language switch and the light/dark toggle.

## Running it

Download or clone the repository and open `index.html` in any modern browser.
No installation is needed.

---

Made for the Hack Club Explorables Challenge.
