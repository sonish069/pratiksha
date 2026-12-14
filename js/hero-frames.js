(() => {
  const hero = document.querySelector("#hero");
  const stickyContent = hero && hero.querySelector(":scope > .container");
  const imageWrapper = hero && hero.querySelector(".hero-image-wrapper");
  const canvas = hero && hero.querySelector(".hero-frame-canvas");

  if (!hero || !stickyContent || !imageWrapper || !canvas) {
    console.error("Hero frame animation could not start: required hero elements are missing.");
    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const context = canvas.getContext("2d");
  if (!context) {
    console.error("Hero frame animation could not start: canvas is unavailable.");
    return;
  }

  const frameCount = 38;
  const frameDirectory = new URL("../assets/hero-frames/", document.currentScript.src);
  const frameCache = new Map();
  let currentFrame = 0;
  let initialized = false;
  let ready = false;
  let animationFrame = 0;

  function drawFrame(image) {
    const bounds = imageWrapper.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !image.naturalWidth) {
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const canvasWidth = Math.round(bounds.width * pixelRatio);
    const canvasHeight = Math.round(bounds.height * pixelRatio);

    if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.fillStyle = "#102b25";
    context.fillRect(0, 0, bounds.width, bounds.height);

    const scale = Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(image, (bounds.width - width) / 2, (bounds.height - height) / 2, width, height);
    canvas.classList.add("is-ready");
    imageWrapper.classList.add("frame-ready");
  }

  function pruneCache() {
    if (frameCache.size <= 9) {
      return;
    }

    for (const [index, image] of frameCache) {
      if (frameCache.size <= 9) {
        break;
      }

      if (Math.abs(index - currentFrame) > 3 && image.complete) {
        frameCache.delete(index);
      }
    }
  }

  function requestFrame(index) {
    if (frameCache.has(index)) {
      return frameCache.get(index);
    }

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (ready && index === currentFrame) {
        drawFrame(image);
      }
      pruneCache();
    };
    image.onerror = () => {
      console.error(`Hero frame failed to load: ${image.src}`);
      pruneCache();
    };

    const number = String(index * 2 + 1).padStart(4, "0");
    image.src = new URL(`mountain-${number}.jpg`, frameDirectory).href;
    frameCache.set(index, image);
    return image;
  }

  function preloadNearbyFrames() {
    for (let offset = -2; offset <= 2; offset += 1) {
      const index = currentFrame + offset;
      if (index >= 0 && index < frameCount) {
        requestFrame(index);
      }
    }
  }

  function updateFrame() {
    animationFrame = 0;
    const scrollRange = hero.offsetHeight - stickyContent.offsetHeight;
    const heroTop = hero.getBoundingClientRect().top + window.scrollY;
    const progress = scrollRange > 0
      ? Math.min(1, Math.max(0, (window.scrollY - heroTop) / scrollRange))
      : 0;
    const nextFrame = Math.round(progress * (frameCount - 1));

    if (nextFrame === currentFrame) {
      return;
    }

    currentFrame = nextFrame;
    const image = requestFrame(currentFrame);
    if (image.complete && image.naturalWidth) {
      drawFrame(image);
    }

    preloadNearbyFrames();
    pruneCache();
  }

  function scheduleFrameUpdate() {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(updateFrame);
    }
  }

  function initialize() {
    if (initialized) {
      return;
    }

    const firstFrame = requestFrame(0);
    if (firstFrame.complete && firstFrame.naturalWidth) {
      drawFrame(firstFrame);
    }

    if (!canvas.classList.contains("is-ready")) {
      return;
    }

    initialized = true;
    hero.classList.add("has-scroll-frames");
    ready = true;
    window.addEventListener("scroll", scheduleFrameUpdate, { passive: true });
    window.addEventListener("resize", scheduleFrameUpdate);
    scheduleFrameUpdate();
    preloadNearbyFrames();
  }

  const firstFrame = requestFrame(0);
  firstFrame.addEventListener("load", initialize, { once: true });
  if (firstFrame.complete && firstFrame.naturalWidth) {
    initialize();
  }
})();
