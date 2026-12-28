const bmiInput = document.getElementById('bmiInput');
const pbfInput = document.getElementById('pbfInput');
const bmiRange = document.getElementById('bmiRange');
const pbfRange = document.getElementById('pbfRange');
const maleInput = document.getElementById('maleInput');
const femaleInput = document.getElementById('femaleInput');

// Values at the grid lines of the InBody 370S "Body Type" chart, from its first edge to its last.
// PBF: normal range is 10-20% for men and 18-28% for women, the line between is the middle of it.
// BMI: normal range is 18.5-25, the line between is InBody's standard BMI (22 for men, 21.5 for women).
// The outer cells are two steps of the InBody scale wide, values beyond them stay on the edge. This was measured
// for the last PBF column and assumed for the others, it only moves the point inside its cell, not to another type.
const gridLines = {
    male: { pbf: [0, 10, 15, 20, 30], bmi: [10, 18.5, 22, 25, 35] },
    female: { pbf: [8, 18, 23, 28, 38], bmi: [10, 18.5, 21.5, 25, 35] }
};

// Ids of the cells, from the lowest BMI row to the highest and from the lowest PBF column to the highest
const cells = [
    ['thin', 'slightlyThin', 'slightlyThin', 'sarcopenic'],
    ['slimMuscular', 'slim', 'average', 'sarcopenic'],
    ['muscular', 'muscular', 'average', 'slightlyObeseByFat'],
    ['athletic', 'athletic', 'slightlyObeseByWeight', 'obesity']
];

const notes = {
    athletic: 'A high BMI with little body fat, so most of the extra weight is muscle.',
    slightlyObeseByWeight: 'Above the normal weight, with body fat still in the normal range.',
    obesity: 'Weight and body fat are both above the normal range.',
    muscular: 'A normal weight, with more muscle and less fat than average.',
    average: 'Weight and body fat are both in the normal range.',
    slightlyObeseByFat: 'A normal weight, with body fat above the normal range.',
    slimMuscular: 'A light, lean body with very little fat.',
    slim: 'A light body, with body fat on the lower side of normal.',
    sarcopenic: 'A light body with high body fat and little muscle.',
    thin: 'Below the normal weight, with very little body fat.',
    slightlyThin: 'Below the normal weight, with body fat in the normal range.'
};

function getSex() {
    return femaleInput.checked ? 'female' : 'male';
}

// A value on a line belongs to the next cell, except the end of the normal PBF range (20% or 28%) which is still normal
function getCell(value, lines, isLastLineNormal) {
    if (value > lines[3] || (value == lines[3] && !isLastLineNormal)) {
        return 3;
    }

    return value >= lines[2] ? 2 : value >= lines[1] ? 1 : 0;
}

// All cells have the same size, so each one is scaled between its own two grid lines
function getPosition(value, lines, cell) {
    value = Math.min(Math.max(value, lines[0]), lines[4]);
    return (cell + (value - lines[cell]) / (lines[cell + 1] - lines[cell])) / 4;
}

function setText(id, text) {
    const element = document.getElementById(id);

    // Screen readers announce every change, so only change it when needed
    if (element.textContent != text) {
        element.textContent = text;
    }
}

function setAxis(id, lines) {
    document.querySelectorAll('#' + id + ' span').forEach(function (label, index) {
        label.textContent = lines[index + 1];
    });
}

function update() {
    const lines = gridLines[getSex()];
    const isEmpty = bmiInput.value === '' || pbfInput.value === '';
    const plot = document.getElementById('plot');

    setAxis('bmiAxis', lines.bmi);
    setAxis('pbfAxis', lines.pbf);

    document.querySelectorAll('.cell.active').forEach(function (cell) {
        cell.classList.remove('active');
    });

    plot.classList.toggle('empty', isEmpty);

    if (isEmpty) {
        setText('type', '–');
        setText('note', 'Enter both your BMI and percent body fat.');
        return;
    }

    const bmi = Number(bmiInput.value);
    const pbf = Number(pbfInput.value);
    const row = getCell(bmi, lines.bmi, false);
    const column = getCell(pbf, lines.pbf, true);
    const cell = document.getElementById(cells[row][column]);

    cell.classList.add('active');
    setText('type', cell.textContent);
    setText('note', notes[cell.id]);
    plot.style.setProperty('--x', getPosition(pbf, lines.pbf, column) * 100 + '%');
    plot.style.setProperty('--y', getPosition(bmi, lines.bmi, row) * 100 + '%');
}

function setValues(bmi, pbf) {
    bmiInput.value = bmiRange.value = bmi;
    pbfInput.value = pbfRange.value = pbf;
    update();
}

function connect(input, range) {
    input.addEventListener('input', function () {
        // The number is not finished yet, like "22."
        if (input.validity.badInput) {
            return;
        }

        if (input.value < 0) {
            input.value = 0;
        }

        if (input.value > 100) {
            input.value = 100;
        }

        if (input.value !== '') {
            range.value = input.value;
        }

        update();
    });

    range.addEventListener('input', function () {
        input.value = range.value;
        update();
    });
}

connect(bmiInput, bmiRange);
connect(pbfInput, pbfRange);
maleInput.addEventListener('change', update);
femaleInput.addEventListener('change', update);

// Pressing Enter in a field closes the keyboard and does not reload the page
document.getElementById('controls').addEventListener('submit', function (event) {
    event.preventDefault();
    document.activeElement.blur();
});

setValues(22, 17.5);
