
const calendar = document.getElementById("calendar");

// Guardar los planes que el servidor permite consultar
let availablePlans = [];

// Crear las 31 casillas
function createCalendar() {

    for (let day = 1; day <= 31; day++) {

        const door = document.createElement("div");

        door.classList.add("door", "locked");
        door.id = `day-${day}`;

        door.innerHTML = `
            <span class="door-number">${day}</span>
            <span class="door-icon">🔒</span>
            <p class="door-content">Sorpresa cerrada</p>
        `;

        calendar.appendChild(door);
    }
}

// Consultar los planes desbloqueados
async function loadPlans() {

    try {

        const params = new URLSearchParams(window.location.search);
        const testDay = params.get("testDay");

        const apiUrl = testDay
            ? `/api/plans?testDay=${encodeURIComponent(testDay)}`
            : "/api/plans";

        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error("Error al cargar los planes");
        }

        const data = await response.json();

        availablePlans = data.plans;

        availablePlans.forEach(plan => {

            const door = document.getElementById(`day-${plan.day}`);

            if (!door) return;

            // Desbloquear visualmente la casilla
            door.classList.remove("locked");
            door.classList.add("unlocked");

            door.querySelector(".door-icon").textContent = "❤️";
            door.querySelector(".door-content").textContent =
                "Pulsa para descubrir tu sorpresa";

            // Permitir abrir la casilla
            door.addEventListener("click", () => {

                const isOpen = door.classList.contains("open");

                if (isOpen) {

                    door.classList.remove("open");

                    door.querySelector(".door-content").textContent =
                        "Pulsa para descubrir tu sorpresa";

                } else {

                    // Cerrar otras casillas abiertas
                    document.querySelectorAll(".door.open").forEach(openDoor => {
                        openDoor.classList.remove("open");
                    });

                    door.classList.add("open");

                    door.querySelector(".door-content").textContent =
                        `${plan.title}: ${plan.description}`;

                }

            });

        });

    } catch (error) {

        console.error("No se pudieron cargar los planes:", error);

    }
}

// Iniciar calendario
createCalendar();
loadPlans();
