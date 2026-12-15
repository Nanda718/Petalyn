/* AOS SCRIPT ------------------------------------------------------*/
if (typeof AOS !== "undefined") {
    AOS.init({
        duration: 1200,
        once: true
    });
}

if (document.querySelector(".mySwiper")) {
    const swiper = new Swiper(".mySwiper", {
        loop: true,
        centeredSlides: true,
        slidesPerView: 1,
        speed: 1500,
        navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev",
        },
    });
}

/* MOBILE BTN SCRIPT ----------------------------------------------------*/
const mobileBtn = document.querySelector(".mobile-btn");
const mobileMenu = document.querySelector(".mobile-menu");

if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener("click", () => {
        mobileMenu.classList.toggle("active");
    });
}