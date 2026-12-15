const counters = document.querySelectorAll(".counter");

if (counters.length > 0) {
    const animarContador = (counter) => {
        if (counter.dataset.animado === "true") return;
        counter.dataset.animado = "true";

        const target = Number(counter.dataset.target) || 0;
        const plus = counter.dataset.plus === "true";
        let current = 0;
        const increment = Math.max(target / 100, 1);

        const updateCounter = () => {
            if (current < target) {
                current = Math.min(current + increment, target);
                counter.textContent = Math.ceil(current);
                if (current < target) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = plus ? `${target}+` : String(target);
                }
            } else {
                counter.textContent = plus ? `${target}+` : String(target);
            }
        };

        requestAnimationFrame(updateCounter);
    };

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animarContador(entry.target);
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.3 }
        );

        counters.forEach(counter => observer.observe(counter));
    } else {
        counters.forEach(animarContador);
    }
}
