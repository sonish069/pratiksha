(() => {
  const grid = document.querySelector("#treks-grid");
  const filterButtons = document.querySelectorAll("[data-filter]");
  const trekSelect = document.querySelector("#preferredTrek");

  if (!grid || !trekSelect) {
    console.error("Trek routes could not be rendered: required page elements are missing.");
    return;
  }

  const routes = [
    {
      id: "manaslu-circuit",
      name: "Manaslu Circuit Trek",
      region: "Manaslu Region",
      duration: "14–18 days",
      difficulty: "Challenging",
      altitude: "5,106 m · Larkya La",
      categories: ["favorite", "remote"],
      image: "assets/treks/manaslu-circuit.jpg",
      imageAlt: "Mount Manaslu seen on the Manaslu Circuit in Nepal",
      photoCredit: {
        title: "Manaslu Circuit Trek- Mountain",
        author: "MITESHSTHA",
        source: "https://commons.wikimedia.org/wiki/File:Manaslu_Circuit_Trek-_Mountain.jpg",
        license: "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
        licenseName: "CC BY-SA 4.0"
      },
      summary: "A quieter high-altitude circuit crossing Larkya La, with a steady pace and time to acclimatize.",
      highlights: [
        "Cross the Larkya La pass (5,106 m)",
        "Walk through traditional mountain villages",
        "Build in acclimatization and flexible rest days"
      ],
      safetyNote: "The itinerary and pass crossing are adjusted for weather, altitude response, and current trail conditions."
    },
    {
      id: "mardi-himal",
      name: "Mardi Himal Trek",
      region: "Annapurna Region",
      duration: "5–7 days",
      difficulty: "Moderate",
      altitude: "Up to 4,500 m",
      categories: ["favorite", "annapurna"],
      image: "assets/treks/mardi-himal.jpg",
      imageAlt: "Sunrise over Mardi Himal and the Annapurna range",
      photoCredit: {
        title: "Sunrise from Mardi",
        author: "Smk369",
        source: "https://commons.wikimedia.org/wiki/File:Sunrise_from_Mardi.jpg",
        license: "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
        licenseName: "CC BY-SA 4.0"
      },
      summary: "A compact ridge walk with close-up Himalayan views and flexible daily stages.",
      highlights: [
        "Follow forest trails onto the high ridgeline",
        "Take in views of Machhapuchhre and the Annapurna range",
        "Adjust the pace to suit a shorter itinerary"
      ],
      safetyNote: "The highest viewpoint and daily distances depend on weather, trail conditions, and how you are feeling at altitude."
    },
    {
      id: "annapurna-base-camp",
      name: "Annapurna Base Camp",
      region: "Annapurna Region",
      duration: "7–12 days",
      difficulty: "Moderate",
      altitude: "4,130 m",
      categories: ["annapurna"],
      image: "assets/treks/annapurna-base-camp.jpg",
      imageAlt: "Snow-covered Annapurna Base Camp beneath the surrounding peaks",
      photoCredit: {
        title: "Annapurna Base Camp with snow",
        author: "Samdesherpa",
        source: "https://commons.wikimedia.org/wiki/File:Annapurna_Base_Camp_with_snow.jpg",
        license: "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
        licenseName: "CC BY-SA 4.0"
      },
      summary: "A gradual approach through mountain villages into the dramatic Annapurna Sanctuary.",
      highlights: [
        "Reach the Annapurna Sanctuary and base camp",
        "Pass through varied hillside and alpine landscapes",
        "Choose a pace with room for rest and acclimatization"
      ],
      safetyNote: "Daily stages are planned around the group's pace and changed when weather, trail, or altitude conditions call for it."
    },
    {
      id: "annapurna-circuit",
      name: "Annapurna Circuit",
      region: "Annapurna Region",
      duration: "12–18 days",
      difficulty: "Challenging",
      altitude: "5,416 m · Thorong La",
      categories: ["annapurna", "remote"],
      image: "assets/treks/annapurna-circuit-thorong-la.jpg",
      imageAlt: "High-altitude trail approaching Thorong La Pass",
      photoCredit: {
        title: "Trekking trail to Thorong Pass",
        author: "AjayKumarShrestha",
        source: "https://commons.wikimedia.org/wiki/File:Trekking_trail_to_Thorong_Pass.JPG",
        license: "https://creativecommons.org/licenses/by-sa/4.0/deed.en",
        licenseName: "CC BY-SA 4.0"
      },
      summary: "A varied high-pass journey from subtropical valleys to the crossing of Thorong La.",
      highlights: [
        "Cross Thorong La pass (5,416 m)",
        "Experience changing landscapes and local communities",
        "Allow time for acclimatization before the pass"
      ],
      safetyNote: "The pass day is weather-dependent; the route includes flexibility for acclimatization and changing trail conditions."
    },
    {
      id: "everest-base-camp",
      name: "Everest Base Camp",
      region: "Khumbu Region",
      duration: "12–16 days",
      difficulty: "Challenging",
      altitude: "5,364 m · Base Camp",
      categories: ["remote"],
      image: "assets/treks/everest-base-camp.jpg",
      imageAlt: "Khumbutse peak, Khumbu Glacier, and Everest Base Camp in Nepal",
      photoCredit: {
        title: "Khumbutse",
        author: "Peellden",
        source: "https://commons.wikimedia.org/wiki/File:Khumbutse.jpg",
        license: "https://creativecommons.org/licenses/by-sa/3.0/deed.en",
        licenseName: "CC BY-SA 3.0"
      },
      summary: "A classic Khumbu journey with planned acclimatization and time to explore Sherpa villages.",
      highlights: [
        "Trek through the Khumbu valley and Sherpa communities",
        "Visit Everest Base Camp (seasonal conditions permitting)",
        "Include acclimatization days along the way"
      ],
      safetyNote: "High-altitude plans are paced for acclimatization and remain subject to weather, health, and trail conditions."
    },
    {
      id: "custom-yoga-photo",
      name: "Custom Yoga & Photography Trek",
      region: "Tailored to your route",
      duration: "Flexible",
      difficulty: "Personalized",
      altitude: "Set by route",
      categories: ["yoga"],
      image: "assets/hero-frames/mountain-0075.jpg",
      imageAlt: "Himalayan mountain scenery",
      summary: "A private itinerary shaped around your interests, with optional trail mobility and photography stops.",
      highlights: [
        "Choose a route and walking pace together",
        "Add optional morning mobility or yoga",
        "Leave time for photography and unhurried breaks"
      ],
      safetyNote: "The route, altitude, and daily plan are agreed in advance and adapted to the season and group."
    }
  ];

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function createRouteCard(route) {
    const column = document.createElement("div");
    column.className = "col-md-6 col-xl-4 trek-route";
    column.dataset.categories = route.categories.join(" ");
    const photoCredit = route.photoCredit
      ? `<small class="trek-photo-credit">
          Photo: <a href="${escapeHtml(route.photoCredit.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(route.photoCredit.title)}</a>
          by ${escapeHtml(route.photoCredit.author)} ·
          <a href="${escapeHtml(route.photoCredit.license)}" target="_blank" rel="noopener noreferrer">${escapeHtml(route.photoCredit.licenseName)}</a>
          · resized
        </small>`
      : "";
    column.innerHTML = `
      <article class="trek-card">
        <div class="trek-card-image">
          <img
            src="${escapeHtml(route.image)}"
            alt="${escapeHtml(route.imageAlt)}"
            loading="lazy"
            decoding="async"
          />
          ${photoCredit}
        </div>
        <div class="trek-card-header">
          ${route.categories.includes("favorite") ? '<span class="trek-favorite-ribbon">Signature Favorite</span>' : ""}
          <div class="small text-pine fw-semibold mb-1">${escapeHtml(route.region)}</div>
          <h3 class="h4 fw-bold mb-3">${escapeHtml(route.name)}</h3>
          <div class="d-flex flex-wrap gap-2">
            <span class="trek-meta-badge">${escapeHtml(route.duration)}</span>
            <span class="trek-meta-badge">${escapeHtml(route.difficulty)}</span>
          </div>
        </div>
        <div class="p-4 pt-2">
          <p class="text-muted-slate small mb-3">${escapeHtml(route.summary)}</p>
          <div class="d-flex align-items-center justify-content-between gap-2">
            <span class="small fw-semibold text-pine">${escapeHtml(route.altitude)}</span>
            <button
              type="button"
              class="btn btn-outline-pine btn-sm"
              data-bs-toggle="modal"
              data-bs-target="#trekModal"
              data-trek-id="${escapeHtml(route.id)}"
              aria-label="View ${escapeHtml(route.name)} details"
            >View details</button>
          </div>
        </div>
      </article>
    `;
    return column;
  }

  grid.replaceChildren(...routes.map(createRouteCard));

  routes.forEach((route) => {
    const option = document.createElement("option");
    option.value = route.name;
    option.textContent = route.name;
    trekSelect.append(option);
  });

  filterButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((filterButton) => {
        const isActive = filterButton === button;
        filterButton.classList.toggle("active", isActive);
        filterButton.setAttribute("aria-pressed", String(isActive));
      });

      grid.querySelectorAll(".trek-route").forEach((card) => {
        const categories = card.dataset.categories.split(" ");
        card.hidden = filter !== "all" && !categories.includes(filter);
      });
    });
  });

  const modal = document.querySelector("#trekModal");
  if (!modal) {
    console.error("Trek route details are unavailable: the details modal is missing.");
    return;
  }

  let selectedRoute = null;
  let scrollToInquiryAfterModal = false;

  modal.addEventListener("show.bs.modal", (event) => {
    const trigger = event.relatedTarget;
    selectedRoute = routes.find((route) => route.id === trigger?.dataset.trekId);
    if (!selectedRoute) {
      console.error("Trek route details could not be loaded: the selected route was not found.");
      return;
    }

    modal.querySelector("#modalRegionBadge").textContent = selectedRoute.region;
    modal.querySelector("#trekModalLabel").textContent = selectedRoute.name;
    modal.querySelector("#modalDuration").textContent = selectedRoute.duration;
    modal.querySelector("#modalDifficulty").textContent = selectedRoute.difficulty;
    modal.querySelector("#modalAltitude").textContent = selectedRoute.altitude;
    modal.querySelector("#modalDescription").textContent = selectedRoute.summary;
    modal.querySelector("#modalSafetyNote").textContent = selectedRoute.safetyNote;

    const highlights = modal.querySelector("#modalHighlights");
    highlights.replaceChildren(...selectedRoute.highlights.map((highlight) => {
      const item = document.createElement("li");
      item.textContent = highlight;
      return item;
    }));
  });

  modal.addEventListener("hidden.bs.modal", () => {
    if (!scrollToInquiryAfterModal) {
      return;
    }

    scrollToInquiryAfterModal = false;
    const inquiry = document.querySelector("#inquiry");
    if (!inquiry) {
      console.error("Trek inquiry could not be opened: the inquiry section is missing.");
      return;
    }

    trekSelect.focus({ preventScroll: true });
    inquiry.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  });

  const inquireButton = modal.querySelector("#modalInquireBtn");
  inquireButton.addEventListener("click", () => {
    if (!selectedRoute) {
      console.error("Trek inquiry could not be prepared: no route is selected.");
      return;
    }

    trekSelect.value = selectedRoute.name;
    scrollToInquiryAfterModal = true;
    bootstrap.Modal.getOrCreateInstance(modal).hide();
  });
})();
