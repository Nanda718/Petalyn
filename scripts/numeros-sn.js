const counters = document.querySelectorAll(".counter");

if (counters.length > 0) {
    counters.forEach(counter => {
        const target = +counter.dataset.target;
        const plus = counter.dataset.plus === "true";

        function startCounter() {
            let current = 0;

            const updateCounter = () => {
                const increment = target / 150;

                if (current < target) {
                    current += increment;
                    counter.textContent = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = plus ? target + "+" : target;
                }
            };

            updateCounter();
        }

        startCounter();

        setInterval(() => {
            startCounter();
        }, 5000);
    });
}