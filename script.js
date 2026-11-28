
"use strict";

/* =====================================
   FLEXGAMES - DOM ELEMENTS
===================================== */

const loader = document.getElementById("loader");
const gameCards = document.querySelectorAll(".game-card");
const orderForm = document.getElementById("orderForm");
const paymentSelect = document.getElementById("payment");
const totalPrice = document.getElementById("totalPrice");
const toastContainer = document.getElementById("toastContainer");
const gameSearch = document.getElementById("gameSearch");
const paymentPanel = document.getElementById("paymentPanel");
const paymentAmount = document.getElementById("paymentAmount");
const paymentTitle = document.getElementById("paymentTitle");
const orderSection = document.getElementById("order");
const backToGames = document.getElementById("backToGames");
const orderTitle = document.getElementById("orderTitle");
const orderGameImage = document.getElementById("orderGameImage");
const orderGameFallback = document.getElementById("orderGameFallback");
const breadcrumbGame = document.getElementById("breadcrumbGame");
const playerId = document.getElementById("playerId");
const playerIdLabel = document.getElementById("playerIdLabel");
const playerIdHelp = document.getElementById("playerIdHelp");
const serverIdGroup = document.getElementById("serverIdGroup");
const serverId = document.getElementById("serverId");
const summaryProduct = document.getElementById("summaryProduct");
const paymentMethodLabel = document.getElementById("paymentMethodLabel");
const paymentInstructions = document.getElementById("paymentInstructions");
const paymentQr = paymentPanel.querySelector("img");
const gopayDetails = document.getElementById("gopayDetails");
const gopayNumber = document.getElementById("gopayNumber");
const copyGopay = document.getElementById("copyGopay");
const orderReference = document.getElementById("orderReference");
const apiBaseUrl = document.querySelector('meta[name="api-base-url"]')?.content.trim().replace(/\/+$/, "") ?? "";
let selectedGameName = "";
let selectedGameSlug = "";

gameCards.forEach(card => {
    const image = card.querySelector("img");
    const name = card.querySelector("h3").textContent;
    const fallback = card.querySelector(".game-fallback");

    card.title = name;

    const showFallback = () => {
        image.classList.add("is-broken");
        image.classList.remove("is-ready");
        fallback.hidden = false;
    };

    const showImage = () => {
        image.classList.remove("is-broken");
        image.classList.add("is-ready");
        fallback.hidden = true;
    };

    image.addEventListener("load", showImage);
    image.addEventListener("error", showFallback);

    if (image.complete) {
        image.naturalWidth > 0 ? showImage() : showFallback();
    }
});

const heroArtwork = document.querySelector(".console-glow");
const heroConsole = heroArtwork?.closest(".hero-console");

if (heroArtwork && heroConsole) {
    const showHeroLogo = () => {
        heroArtwork.classList.remove("is-broken");
        heroConsole.classList.add("has-logo");
    };

    const showHeroFallback = () => {
        heroArtwork.classList.add("is-broken");
        heroConsole.classList.remove("has-logo");
    };

    heroArtwork.addEventListener("load", showHeroLogo);
    heroArtwork.addEventListener("error", showHeroFallback);

    if (heroArtwork.complete) {
        heroArtwork.naturalWidth > 0 ? showHeroLogo() : showHeroFallback();
    }
}

const parallaxElements = [
    ...document.querySelectorAll(
        ".hero-console, .console-mark, .console-glow, .orbit-one, .orbit-two, .badge-top, .badge-bottom, .game-card img"
    )
].map(element => ({
    element,
    strength: element.matches(".console-mark, .console-glow") ? 14
        : element.matches(".hero-console") ? 7
            : element.matches(".orbit-one, .orbit-two") ? 11
                : element.matches(".badge-top, .badge-bottom") ? 13
                    : 6
}));

let parallaxFrame = null;

const updateParallax = () => {
    const viewportHeight = window.innerHeight || 1;
    const offsets = parallaxElements.map(({ element, strength }) => {
        if (element.closest("[hidden]")) return null;
        const rect = element.getBoundingClientRect();
        const previousOffset = Number.parseFloat(
            element.style.getPropertyValue("--parallax-y")
        ) || 0;
        const baseTop = rect.top - previousOffset;
        const baseBottom = baseTop + rect.height;

        if (!rect.height || baseBottom < 0 || baseTop > viewportHeight) {
            return { element, value: 0 };
        }

        const distanceFromCenter =
            (baseTop + rect.height / 2 - viewportHeight / 2) / viewportHeight;
        const offset = Math.max(-7, Math.min(7, -distanceFromCenter * strength));

        return { element, value: offset };
    });

    offsets.forEach(update => {
        if (update) {
            update.element.style.setProperty("--parallax-y", `${update.value.toFixed(2)}px`);
        }
    });

    parallaxFrame = null;
};

const requestParallaxUpdate = () => {
    if (!parallaxFrame) {
        parallaxFrame = requestAnimationFrame(updateParallax);
    }
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
    window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
    window.addEventListener("resize", requestParallaxUpdate);
    requestParallaxUpdate();
}

if (
    !prefersReducedMotion &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {
    gameCards.forEach(card => {
        card.addEventListener("pointermove", event => {
            const rect = card.getBoundingClientRect();
            const previousX = Number.parseFloat(
                card.style.getPropertyValue("--cursor-x")
            ) || 0;
            const previousY = Number.parseFloat(
                card.style.getPropertyValue("--cursor-y")
            ) || 0;
            const baseLeft = rect.left - previousX;
            const baseTop = rect.top - previousY + 4;
            const relativeX = event.clientX - (baseLeft + rect.width / 2);
            const relativeY = event.clientY - (baseTop + rect.height / 2);
            const offsetX = Math.max(-6, Math.min(6, relativeX * 0.04));
            const offsetY = Math.max(-6, Math.min(6, relativeY * 0.04));

            card.style.setProperty("--cursor-x", `${offsetX.toFixed(2)}px`);
            card.style.setProperty("--cursor-y", `${offsetY.toFixed(2)}px`);
        });

        card.addEventListener("pointerleave", () => {
            card.style.setProperty("--cursor-x", "0px");
            card.style.setProperty("--cursor-y", "0px");
        });
    });
}

const heroVisual = document.querySelector(".hero-visual");
const heroPointerLayers = [
    { element: heroConsole, strength: 1 },
    { element: heroVisual?.querySelector(".orbit-one"), strength: -0.35 },
    { element: heroVisual?.querySelector(".orbit-two"), strength: -0.2 },
    { element: heroVisual?.querySelector(".badge-top"), strength: 0.55 },
    { element: heroVisual?.querySelector(".badge-bottom"), strength: 0.55 }
].filter(layer => layer.element);

if (
    !prefersReducedMotion &&
    heroVisual &&
    heroConsole &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {
    heroVisual.addEventListener("pointermove", event => {
        const bounds = heroVisual.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;

        const pointerX = Math.max(-1, Math.min(
            1,
            ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
        ));
        const pointerY = Math.max(-1, Math.min(
            1,
            ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
        ));

        heroPointerLayers.forEach(({ element, strength }) => {
            element.style.setProperty(
                "--pointer-x",
                `${(pointerX * 20 * strength).toFixed(2)}px`
            );
            element.style.setProperty(
                "--pointer-y",
                `${(pointerY * 16 * strength).toFixed(2)}px`
            );
        });

        heroConsole.style.setProperty(
            "--pointer-rotate-x",
            `${(-pointerY * 10).toFixed(2)}deg`
        );
        heroConsole.style.setProperty(
            "--pointer-rotate-y",
            `${(pointerX * 12).toFixed(2)}deg`
        );
    });

    heroVisual.addEventListener("pointerleave", () => {
        heroPointerLayers.forEach(({ element }) => {
            element.style.removeProperty("--pointer-x");
            element.style.removeProperty("--pointer-y");
        });
        heroConsole.style.removeProperty("--pointer-rotate-x");
        heroConsole.style.removeProperty("--pointer-rotate-y");
    });
}

/* =====================================
   LOADING SCREEN
===================================== */

window.addEventListener("load", () => {
    setTimeout(() => {
        loader.classList.add("hidden");
    }, 800);
});

/* =====================================
   TOAST NOTIFICATION
===================================== */

function showToast(message, type = "success") {
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3500);
}

/* =====================================
   GAME SELECTION
===================================== */

function selectGame(card) {
    const gameName = card.dataset.game;

    if (!gameName) return;

    selectedGameSlug = gameName;
    selectedGameName = card.querySelector("h3").textContent.trim();
    orderTitle.textContent = `Top Up ${selectedGameName}`;
    breadcrumbGame.textContent = selectedGameName;

    const gameImage = card.querySelector("img");
    const gameFallback = card.querySelector(".game-fallback");
    orderGameFallback.textContent = gameFallback.textContent.trim();
    orderGameFallback.hidden = gameImage.classList.contains("is-ready");
    orderGameImage.hidden = !gameImage.classList.contains("is-ready");
    orderGameImage.src = gameImage.currentSrc || gameImage.src;
    orderGameImage.alt = selectedGameName;
    orderGameImage.onerror = () => {
        orderGameImage.hidden = true;
        orderGameFallback.hidden = false;
    };
    orderGameImage.onload = () => {
        orderGameImage.hidden = false;
        orderGameFallback.hidden = true;
    };

    const isRoblox = gameName === "roblox";
    playerIdLabel.textContent = isRoblox ? "Username Roblox (wajib)" : "User ID / Player ID";
    playerId.placeholder = isRoblox ? "Masukkan username Roblox" : "Masukkan User ID";
    playerIdHelp.textContent = isRoblox
        ? "Masukkan username Roblox, bukan kata sandi."
        : "Masukkan ID akun game yang akan menerima top up.";

    const needsServerId = gameName === "mobile-legends";
    serverIdGroup.hidden = !needsServerId;
    serverId.required = needsServerId;

    orderForm.reset();
    totalPrice.textContent = formatRupiah(0);
    summaryProduct.textContent = "Pilih nominal top up";
    orderReference.textContent = "-";
    paymentPanel.hidden = true;
    document.body.classList.add("is-ordering");
    orderSection.hidden = false;
    window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
    });
}

backToGames.addEventListener("click", () => {
    document.body.classList.remove("is-ordering");
    orderSection.hidden = true;
    document.getElementById("games").scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth"
    });
});

gameCards.forEach(card => {
    card.addEventListener("click", () => {
        gameCards.forEach(item => item.classList.remove("selected"));
        card.classList.add("selected");
        selectGame(card);
    });

    card.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            gameCards.forEach(item => item.classList.remove("selected"));
            card.classList.add("selected");
            selectGame(card);
        }
    });
});

gameSearch.addEventListener("input", () => {
    const query = gameSearch.value.trim().toLowerCase();

    gameCards.forEach(card => {
        const name = card.dataset.game.replaceAll("-", " ");
        card.hidden = !name.includes(query);
    });
});

/* =====================================
   PRICE FORMAT
===================================== */

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);
}

orderForm.querySelectorAll('input[name="product"]').forEach(productOption => {
    productOption.addEventListener("change", () => {
        const price = Number(productOption.value) || 0;
        const packageName = productOption.closest(".package-option").querySelector(".package-name").textContent;
        totalPrice.textContent = formatRupiah(price);
        summaryProduct.textContent = packageName;
        paymentPanel.hidden = true;
        orderReference.textContent = "-";
    });
});

paymentSelect.addEventListener("change", () => {
    paymentPanel.hidden = true;
    orderReference.textContent = "-";
});

playerId.addEventListener("input", () => {
    paymentPanel.hidden = true;
    orderReference.textContent = "-";
});

serverId.addEventListener("input", () => {
    paymentPanel.hidden = true;
    orderReference.textContent = "-";
});

copyGopay.addEventListener("click", () => {
    if (!navigator.clipboard?.writeText) {
        showToast("Fitur salin tidak tersedia. Salin nomor GoPay secara manual.", "error");
        return;
    }

    navigator.clipboard.writeText(gopayNumber.textContent.trim())
        .then(() => showToast("Nomor GoPay berhasil disalin.", "success"))
        .catch(() => showToast("Nomor gagal disalin. Silakan salin secara manual.", "error"));
});

/* =====================================
   ORDER VALIDATION
===================================== */

orderForm.addEventListener("submit", async event => {
    event.preventDefault();

    const game = selectedGameName.trim();
    const userId = playerId.value.trim();
    const product = Number(orderForm.querySelector('input[name="product"]:checked')?.value);
    const payment = paymentSelect.value;

    if (!game || !selectedGameSlug) {
        showToast("Silakan pilih game terlebih dahulu.", "error");
        return;
    }

    if (!userId) {
        showToast("User ID harus diisi.", "error");
        return;
    }

    if (selectedGameSlug === "mobile-legends" && !serverId.value.trim()) {
        showToast("Server ID harus diisi.", "error");
        serverId.focus();
        return;
    }

    if (!product || !payment) {
        showToast("Lengkapi nominal dan pembayaran.", "error");
        return;
    }

    if (payment === "DANA") {
        paymentPanel.hidden = true;
        showToast("Pembayaran DANA belum tersedia. Silakan pilih QRIS atau GoPay.", "error");
        return;
    }

    if (!apiBaseUrl && (location.protocol === "file:" || location.hostname.endsWith("github.io"))) {
        showToast("Backend MySQL belum terhubung. Jalankan backend atau atur URL API terlebih dahulu.", "error");
        return;
    }

    const order = {
        gameSlug: selectedGameSlug,
        playerId: userId,
        serverId: selectedGameSlug === "mobile-legends" ? serverId.value.trim() : null,
        amount: product,
        payment
    };

    const submitButton = orderForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
        const response = await fetch(`${apiBaseUrl}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(order),
            signal: AbortSignal.timeout(10000)
        });
        const result = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(result?.error || "Pesanan gagal disimpan.");
        }

        if (result?.orderId === undefined || result?.orderId === null) {
            throw new Error("Server tidak mengembalikan nomor pesanan.");
        }

        orderReference.textContent = String(result.orderId);
        paymentAmount.textContent = formatRupiah(product);
        const isGopay = payment === "GoPay";
        paymentMethodLabel.textContent = isGopay ? "PEMBAYARAN GOPAY" : "PEMBAYARAN QRIS";
        paymentTitle.textContent = isGopay ? "Kirim pembayaran ke GoPay" : "Scan untuk membayar";
        paymentInstructions.textContent = isGopay
            ? "Kirim sesuai nominal ke nomor GoPay berikut. Pastikan nomor tujuan sudah benar."
            : "Gunakan aplikasi pembayaran yang mendukung QRIS.";
        paymentQr.hidden = isGopay;
        gopayDetails.hidden = !isGopay;
        paymentPanel.hidden = false;
        paymentPanel.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "center"
        });

        showToast(
            isGopay ? "Pesanan tersimpan. Nomor GoPay ditampilkan; pembayaran belum diverifikasi otomatis." :
                "Pesanan tersimpan. Kode QR ditampilkan; pembayaran belum diverifikasi otomatis.",
            "success"
        );
    } catch (error) {
        console.error("Gagal menyimpan pesanan:", error);
        showToast(
            error instanceof TypeError || error.name === "TimeoutError"
                ? "Server pesanan tidak bisa dihubungi. Pastikan backend MySQL aktif."
                : error.message,
            "error"
        );
    } finally {
        submitButton.disabled = false;
    }
});
