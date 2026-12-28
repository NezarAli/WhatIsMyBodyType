var shared = getSharedResult();
var shareModal;

if (shared == null) {
    document.getElementById('share').style.display = 'inline'
} else {
    const name = shared.get('name');

    if (name) {
        document.getElementById('header').style.display = 'block'
        document.getElementById('name').textContent = name + "'s"
    }

    pbfInput.value = shared.get('pbf');
    bmiInput.value = shared.get('bmi');

    // Links shared before the sex was added have no value for it, they keep the scale they were made with
    femaleInput.checked = shared.get('sex') == 'female';
    maleInput.checked = !femaleInput.checked;

    pbfInput.disabled = true;
    bmiInput.disabled = true;
    maleInput.disabled = true;
    femaleInput.disabled = true;

    drawPoint(pbfInput.value, bmiInput.value);

    document.getElementById('redirect').style.display = 'inline'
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

document.getElementById('share').addEventListener('click', function () {
    document.getElementById("nameInput").value = "";
    shareModal = new bootstrap.Modal(document.getElementById("shareModal"));
    shareModal.show();
});

// Without this, pressing Enter in the name field reloads the page
document.querySelector('#shareModal form').addEventListener('submit', function (event) {
    event.preventDefault();
});

document.getElementById('copyLink').addEventListener('click', function () {
    navigator.clipboard.writeText(getLink());
});

document.getElementById('facebook').addEventListener('click', function () {
    window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(getLink()), '_blank');
});

document.getElementById('x').addEventListener('click', function () {
    window.open('https://x.com/intent/tweet?text=' + encodeURIComponent('Check out my Body Type!') + '&url=' + encodeURIComponent(getLink()), '_blank');
});

document.getElementById('whatsapp').addEventListener('click', function () {
    window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent('Check out my Body Type! ' + getLink()), '_blank');
});

function getLink() {
    shareModal.hide();

    // URLSearchParams encodes every character, btoa alone fails on Arabic names and emojis
    const result = new URLSearchParams({
        name: nameInput.value.trim(),
        sex: getSex(),
        bmi: bmiInput.value,
        pbf: pbfInput.value
    });

    return 'https://whatismybodytype.com/?id=' + encodeURIComponent(btoa(result.toString()));
}
