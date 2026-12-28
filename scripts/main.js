var bmiInput = document.getElementById('bmiInput');
var pbfInput = document.getElementById('pbfInput');
var nameInput = document.getElementById('nameInput');
var maleInput = document.getElementById('maleInput');
var femaleInput = document.getElementById('femaleInput');

pbfInput.value = 17.5;
bmiInput.value = 22;

const containerWidth = 400;
const shapeHeight = 100;
var ratio, fontSize;

// Values at the grid lines of the InBody 370S "Body Type" chart, from its first edge to its last.
// PBF: normal range is 10-20% for men and 18-28% for women, the line between is the middle of it.
// BMI: normal range is 18.5-25, the line between is InBody's standard BMI (22 for men, 21.5 for women).
// The outer cells are two steps of the InBody scale wide, values beyond them stay on the edge. This was measured
// for the last PBF column and assumed for the others, it only moves the point inside its cell, not to another type.
const gridLines = {
    male: { pbf: [0, 10, 15, 20, 30], bmi: [10, 18.5, 22, 25, 35] },
    female: { pbf: [8, 18, 23, 28, 38], bmi: [10, 18.5, 21.5, 25, 35] }
};

function onResize() {
    const width = window.innerWidth;

    // https://getbootstrap.com/docs/5.0/layout/breakpoints/#available-breakpoints
    if (width >= 1400) { // Very large desktops and full HD monitors
        ratio = 0.8
        fontSize = '16px';
    } else if (width >= 1200) { // Larger desktops and wide screens
        ratio = 0.8
        fontSize = '16px';
    } else if (width >= 992) { // Laptops and desktops
        ratio = 0.6
        fontSize = '18px';
    } else if (width >= 768) { // Tablets and small laptops
        ratio = 0.6
        fontSize = '18px';
    } else if (width >= 576) { // Larger mobile devices and small tablets
        ratio = 0.8
        fontSize = '16px';
    } else { // Mobile phones in portrait mode
        ratio = Math.max(1.2, containerWidth / (width - 20)) // Smaller on very narrow screens so it still fits
        fontSize = '13px';
    }

    document.querySelectorAll('.container').forEach(function (container) {
        container.style.width = containerWidth / ratio + 'px';
    });

    document.querySelectorAll('.shape').forEach(function (shape) {
        shape.style.height = shapeHeight / ratio + 'px';
        shape.style.fontSize = fontSize;
    });

    drawPoint(pbfInput.value, bmiInput.value);
}

document.getElementById('redirect').addEventListener('click', function () {
    window.open('https://whatismybodytype.com/', '_self');
});

function setCustomListener(field) {
    field.addEventListener('input', function () {
        if (field.value < 0) {
            field.value = 0
        }

        if (field.value > 100) {
            field.value = 100
        }

        drawPoint(pbfInput.value, bmiInput.value);
    });
}

function getSex() {
    return femaleInput.checked ? 'female' : 'male';
}

function drawPoint(pbf, bmi) {
    const point = document.getElementById('point');

    if (pbf === '' || bmi === '') {
        point.style.display = 'none';
        return;
    }

    const lines = gridLines[getSex()];
    point.style.display = 'block';
    point.style.left = getPosition(Number(pbf), lines.pbf) + 'px';
    point.style.bottom = getPosition(Number(bmi), lines.bmi) + 'px';
}

// All cells have the same size, so each one is scaled between its own two grid lines
function getPosition(value, lines) {
    const last = lines.length - 1;
    value = Math.min(Math.max(value, lines[0]), lines[last]);

    let cell = 0;
    while (cell < last - 1 && value >= lines[cell + 1]) {
        cell++;
    }

    const position = cell + (value - lines[cell]) / (lines[cell + 1] - lines[cell]);
    return position * shapeHeight / ratio - 5;
}

setCustomListener(pbfInput);
setCustomListener(bmiInput);

[maleInput, femaleInput].forEach(function (input) {
    input.addEventListener('change', function () {
        drawPoint(pbfInput.value, bmiInput.value);
    });
});

window.addEventListener('resize', onResize);
onResize();
