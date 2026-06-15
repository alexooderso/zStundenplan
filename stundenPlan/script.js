let aktuelleZelle = null;

const tage = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const zeiten = [
    "8:00 - 08:45",
    "08:50 - 09:40",
    "09:55 - 10:45",
    "10:50 - 11:40",
    "11:45 - 12:35",
    "12:40 - 13:30",
    "13:35 - 14:25",
    "14:30 - 15:20",
    "15:25 - 16:15",
    "16:20 - 17:10"
];
let gespeicherterPlan = localStorage.getItem("lehrerStundenPlan");

if (gespeicherterPlan) {
    try {
        stundenPlan = JSON.parse(gespeicherterPlan);
    } catch (error) {
        localStorage.removeItem("lehrerStundenPlan");
    }
}

const planBody = document.getElementById("planBody");
const modal = document.getElementById("currBearb");
const editForm = document.getElementById("editForm");
const tiltCard = document.getElementById("tiltCard");
const themeToggle = document.getElementById("themeToggle");

function planBauen() {
    planBody.innerHTML = "";

    for (let stunde = 0; stunde < zeiten.length; stunde++) {
        let zeile = document.createElement("tr");

        let zeitZelle = document.createElement("td");
        zeitZelle.className = "time-cell";

        let einheit = document.createElement("strong");
        einheit.textContent = (stunde + 1) + ". EH";
        zeitZelle.appendChild(einheit);
        zeitZelle.append(zeiten[stunde]);
        zeile.appendChild(zeitZelle);

        for (let tag = 0; tag < tage.length; tag++) {
            let zelle = document.createElement("td");
            zelle.className = "lesson-cell";
            zelle.dataset.key = stunde + "-" + tag;
            zelle.addEventListener("click", function () {
                openBearbeitung(zelle);
            });

            stundeAnzeigen(zelle);
            zeile.appendChild(zelle);
        }

        planBody.appendChild(zeile);
    }
}

function stundeAnzeigen(zelle) {
    let daten = stundenPlan[zelle.dataset.key];
    zelle.innerHTML = "";

    if (!daten || !daten.fach) {
        let leer = document.createElement("div");
        leer.className = "lesson-card empty";
        leer.textContent = "+ Eintrag";
        zelle.appendChild(leer);
        return;
    }

    let karte = document.createElement("div");
    karte.className = "lesson-card " + daten.farbe;

    let fach = document.createElement("span");
    fach.className = "subject";
    fach.textContent = daten.fach;
    karte.appendChild(fach);

    let meta = document.createElement("div");
    meta.className = "meta";

    let details = [daten.klasse, daten.raum, daten.notiz];
    for (let i = 0; i < details.length; i++) {
        if (details[i]) {
            let detail = document.createElement("span");
            detail.textContent = details[i];
            meta.appendChild(detail);
        }
    }

    karte.appendChild(meta);
    zelle.appendChild(karte);
}

function openBearbeitung(zelle) {
    aktuelleZelle = zelle;
    let daten = stundenPlan[zelle.dataset.key] || {};

    document.getElementById("fachInput").value = daten.fach || "";
    document.getElementById("classInput").value = daten.klasse || "";
    document.getElementById("roomInput").value = daten.raum || "";
    document.getElementById("noteInput").value = daten.notiz || "";
    document.getElementById("colorInput").value = daten.farbe || "blue";

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.getElementById("fachInput").focus();
}

function speichern(event) {
    event.preventDefault();

    if (!aktuelleZelle) {
        return;
    }

    let key = aktuelleZelle.dataset.key;
    stundenPlan[key] = {
        fach: document.getElementById("fachInput").value.trim(),
        klasse: document.getElementById("classInput").value.trim(),
        raum: document.getElementById("roomInput").value.trim(),
        notiz: document.getElementById("noteInput").value.trim(),
        farbe: document.getElementById("colorInput").value
    };

    if (!stundenPlan[key].fach) {
        delete stundenPlan[key];
    }

    stundeAnzeigen(aktuelleZelle);
    speichernImBrowser();
    schliessen();
}

function stundeLoeschen() {
    if (aktuelleZelle) {
        delete stundenPlan[aktuelleZelle.dataset.key];
        stundeAnzeigen(aktuelleZelle);
        speichernImBrowser();
    }

    schliessen();
}

function schliessen() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    aktuelleZelle = null;
}

function speichernImBrowser() {
    localStorage.setItem("lehrerStundenPlan", JSON.stringify(stundenPlan));
}

function mausNeigung(event) {
    let box = tiltCard.getBoundingClientRect();
    let x = event.clientX - box.left;
    let y = event.clientY - box.top;
    let mitteX = box.width / 2;
    let mitteY = box.height / 2;

    let rotateY = ((x - mitteX) / mitteX) * 2.2;
    let rotateX = ((mitteY - y) / mitteY) * 1.2;

    tiltCard.style.setProperty("--ry", rotateY + "deg");
    tiltCard.style.setProperty("--rx", rotateX + "deg");
}

function neigungZuruecksetzen() {
    tiltCard.style.setProperty("--ry", "0deg");
    tiltCard.style.setProperty("--rx", "0deg");
}

function themeSetzen(mode) {
    if (mode === "light") {
        document.body.classList.add("light-mode");
        themeToggle.textContent = "Dark Mode";
    } else {
        document.body.classList.remove("light-mode");
        themeToggle.textContent = "White Mode";
    }

    localStorage.setItem("stundenPlanTheme", mode);
}

editForm.addEventListener("submit", speichern);
document.getElementById("closeButton").addEventListener("click", schliessen);
document.getElementById("deleteButton").addEventListener("click", stundeLoeschen);

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        schliessen();
    }
});

themeToggle.addEventListener("click", function () {
    if (document.body.classList.contains("light-mode")) {
        themeSetzen("dark");
    } else {
        themeSetzen("light");
    }
});

tiltCard.addEventListener("mousemove", mausNeigung);
tiltCard.addEventListener("mouseleave", neigungZuruecksetzen);

themeSetzen(localStorage.getItem("stundenPlanTheme") || "dark");
planBauen();
