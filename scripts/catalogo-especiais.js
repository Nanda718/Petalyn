const cardsEspeciais = document.getElementById("cards-catalogo-especiais");

if (cardsEspeciais) {
    fetch("http://localhost:8080/api/produtos?categoria=ESPECIAIS")
        .then(response => response.json())
        .then(produtos => {
            produtos.forEach(especiais => {
                const imagem = especiais.urlImagem || especiais.imagem || "";
                const preco = Number(especiais.preco ?? 0);

                cardsespeciais.innerHTML += `
                    <div class="swiper-slide">
                        <div class="shop-card">
                            <div class="card-img">
                                <img src="${imagem}" alt="${especiais.nome}">
                                <div class="card-information">
                                    <div class="card-information-texts">
                                        <h2>${especiais.nome}</h2>
                                        <span>R$ ${preco.toFixed(2).replace(".", ",")}</span>
                                    </div>
                                    <button type="button" data-produto-id="${especiais.id ?? ""}" data-slug="${especiais.slug ?? ""}">
                                        <i class="fa-solid fa-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });

            new Swiper(".catalogoSwiperespeciais", {
                speed: 1000,
                slidesPerView: 4,
                spaceBetween: "-50",
                navigation: {
                    nextEl: ".especiais-next",
                    prevEl: ".especiais-prev"
                },
                breakpoints: {
                    0: { slidesPerView: 1 },
                    600: { slidesPerView: 2 },
                    900: { slidesPerView: 3 },
                    1200: { slidesPerView: 4 }
                }
            });
        })
        .catch(erro => console.error("Erro ao carregar especiais:", erro));
}