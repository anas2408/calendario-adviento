
const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const CAMPAIGN_YEAR = 2026;
const TIME_ZONE = "Europe/Brussels";

// El modo de pruebas solo se activa desde el servidor
const TEST_MODE = process.env.TEST_MODE === "true";

// Cargar los planes privados
const plans = JSON.parse(
    fs.readFileSync(path.join(__dirname, "plans.json"), "utf8")
);

function getUnlockedDay(req) {

    // Simular un día si el modo de pruebas está activado
    if (TEST_MODE) {

        const testDay = Number(req.query.testDay);

        if (
            req.query.testDay !== undefined &&
            Number.isInteger(testDay) &&
            testDay >= 0 &&
            testDay <= 31
        ) {
            return testDay;
        }
    }

    // Obtener fecha real de Bélgica
    const date = new Intl.DateTimeFormat("en-GB", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "numeric",
        day: "numeric"
    }).formatToParts(new Date());

    const year = Number(date.find(p => p.type === "year").value);
    const month = Number(date.find(p => p.type === "month").value);
    const day = Number(date.find(p => p.type === "day").value);

    if (year < CAMPAIGN_YEAR) return 0;
    if (year > CAMPAIGN_YEAR) return 31;

    if (month < 12) return 0;
    if (month > 12) return 31;

    return day;
}

// Servir el frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// API de planes
app.get("/api/plans", (req, res) => {

    res.set("Cache-Control", "no-store");

    const unlockedDay = getUnlockedDay(req);

    const availablePlans = plans.filter(plan =>
        Number.isInteger(plan.day) &&
        plan.day >= 1 &&
        plan.day <= unlockedDay
    );

    res.json({
        unlockedDay,
        testMode: TEST_MODE,
        plans: availablePlans
    });

});

app.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
    console.log(`Modo de pruebas: ${TEST_MODE ? "ACTIVADO" : "DESACTIVADO"}`);
});
