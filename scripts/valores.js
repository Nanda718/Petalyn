if (document.querySelector(".valuesSwiper")) {
    const valuesSwiper = new Swiper(".valuesSwiper", {
        effect: "cards",
        grabCursor: true,
        loop: true,
        cardsEffect: {
            perSlideOffset: 12,
            perSlideRotate: 2,
            rotate: true,
            slideShadows: false
        }
    });
}