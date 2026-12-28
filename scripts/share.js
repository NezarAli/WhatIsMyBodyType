const nameInput = document.getElementById('nameInput');
const shareDialog = document.getElementById('shareDialog');
const shared = getSharedResult();

if (shared != null) {
    const name = shared.get('name');
    const facts = ['BMI ' + Number(shared.get('bmi')), 'body fat ' + Number(shared.get('pbf')) + '%'];

    if (name) {
        // The name comes from the link, so it is only ever added as text. <bdi> keeps Arabic names in order.
        const owner = document.createElement('bdi');
        owner.textContent = name;
        document.getElementById('owner').replaceChildren(owner, "'s");
    } else {
        document.getElementById('owner').textContent = "This person's";
    }

    // Links shared before the sex was added have no value for it, they keep the scale they were made with
    if (shared.get('sex') == 'female') {
        femaleInput.checked = true;
        facts.unshift('Female');
    } else if (shared.get('sex') == 'male') {
        facts.unshift('Male');
    }

    setValues(Number(shared.get('bmi')), Number(shared.get('pbf')));

    document.getElementById('facts').textContent = facts.join(', ');
    document.getElementById('facts').hidden = false;
    document.getElementById('redirect').hidden = false;
    document.getElementById('controls').hidden = true;
    document.getElementById('share').hidden = true;
}

function getSharedResult() {
    const id = new URLSearchParams(window.location.search).get('id');

    if (id == null) {
        return null;
    }

    try {
        // A "+" that was not encoded in the link is read as a space
        const result = new URLSearchParams(atob(id.replace(/ /g, '+')));
        return isNumber(result.get('pbf')) && isNumber(result.get('bmi')) ? result : null;
    } catch (error) {
        return null;
    }
}

function isNumber(value) {
    return value != null && value.trim() != '' && isFinite(value);
}

function getLink() {
    // URLSearchParams encodes every character, btoa alone fails on Arabic names and emojis
    const result = new URLSearchParams({
        name: nameInput.value.trim(),
        sex: getSex(),
        bmi: bmiInput.value,
        pbf: pbfInput.value
    });

    return 'https://whatismybodytype.com/?id=' + encodeURIComponent(btoa(result.toString()));
}

function openApp(url) {
    window.open(url, '_blank');
    shareDialog.close();
}

document.getElementById('share').addEventListener('click', function () {
    // Nothing to share yet, so go to the field that is missing
    if (bmiInput.value === '' || pbfInput.value === '') {
        (bmiInput.value === '' ? bmiInput : pbfInput).focus();
        return;
    }

    nameInput.value = '';
    document.getElementById('copyLabel').textContent = 'Copy link';
    shareDialog.showModal();
});

document.getElementById('closeShare').addEventListener('click', function () {
    shareDialog.close();
});

// A click on the dialog itself and not on its content is a click outside of it
shareDialog.addEventListener('click', function (event) {
    if (event.target == shareDialog) {
        shareDialog.close();
    }
});

// Pressing Enter in the name field closes the keyboard and does not reload the page
document.getElementById('shareForm').addEventListener('submit', function (event) {
    event.preventDefault();
    nameInput.blur();
});

nameInput.addEventListener('input', function () {
    document.getElementById('copyLabel').textContent = 'Copy link';
});

document.getElementById('copyLink').addEventListener('click', async function () {
    const label = document.getElementById('copyLabel');

    try {
        await navigator.clipboard.writeText(getLink());
        label.textContent = 'Copied';
    } catch (error) {
        label.textContent = 'Not copied';
    }
});

document.getElementById('whatsapp').addEventListener('click', function () {
    openApp('https://api.whatsapp.com/send?text=' + encodeURIComponent('Check out my Body Type! ' + getLink()));
});

document.getElementById('x').addEventListener('click', function () {
    openApp('https://x.com/intent/tweet?text=' + encodeURIComponent('Check out my Body Type!') + '&url=' + encodeURIComponent(getLink()));
});

document.getElementById('facebook').addEventListener('click', function () {
    openApp('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(getLink()));
});

// The phone's own share menu, for every other app
if (navigator.share) {
    document.getElementById('moreApps').hidden = false;
    document.getElementById('moreApps').addEventListener('click', function () {
        navigator.share({ title: 'What Is My Body Type?', text: 'Check out my Body Type!', url: getLink() })
            .then(function () { shareDialog.close(); })
            .catch(function () { /* Closed without sharing */ });
    });
}
