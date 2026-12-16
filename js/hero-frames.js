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

  function easeInOut(value) {
    return value < 0.5
      ? 2 * value * value
      : 1 - Math.pow(-2 * value + 2, 2) / 2;
  }
  const frameCache = new Map();
  let currentFrame = 0;
  let initialized = false;
  let ready = false;
  let animationFrame = 0;

  function drawFrame(image, nextImage, blend) {
    const bounds = imageWrapper.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !image.naturalWidth) {
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
    const canvasWidth = Math.round(bounds.width * pixelRatio);
    const canvasHeight = Math.round(bounds.height * pixelRatio);

    if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.globalAlpha = 1;
    context.fillStyle = "#102b25";
    context.fillRect(0, 0, bounds.width, bounds.height);

    function drawScaledFrame(frame, alpha) {
      const scale = Math.max(bounds.width / frame.naturalWidth, bounds.height / frame.naturalHeight);
      const width = frame.naturalWidth * scale;
      const height = frame.naturalHeight * scale;
      context.globalAlpha = alpha;
      context.drawImage(frame, (bounds.width - width) / 2, (bounds.height - height) / 2, width, height);
    }

    drawScaledFrame(image, 1);
    if (nextImage && nextImage.naturalWidth && blend > 0) {
      drawScaledFrame(nextImage, blend);
    }
    context.globalAlpha = 1;
    canvas.classList.add("is-ready");
    imageWrapper.classList.add("frame-ready");
  }

  function pruneCache() {
    if (frameCache.size <= 13) {
      return;
    }

    for (const [index, image] of frameCache) {
      if (frameCache.size <= 13) {
        break;
      }

      if (Math.abs(index - currentFrame) > 4 && image.complete) {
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
      if (ready) {
        scheduleFrameUpdate();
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
    for (let offset = -3; offset <= 3; offset += 1) {
      const index = currentFrame + offset;
      if (index >= 0 && index < frameCount) {
        requestFrame(index);
      }
    }
  }

  function updateFrame() {
    animationFrame = 0;
    const heroTop = hero.getBoundingClientRect().top + window.scrollY;
    const scrollRange = Math.max(1, hero.offsetHeight);
    const progress = Math.min(1, Math.max(0, (window.scrollY - heroTop) / scrollRange));
    hero.classList.toggle("hero-details-visible", progress > 0);
    hero.classList.toggle("hero-floating-visible", progress > 0);
    const frameProgress = easeInOut(Math.min(1, progress / 0.15));
    const framePosition = frameProgress * (frameCount - 1);
    const lowerFrame = Math.floor(framePosition);
    const upperFrame = Math.min(frameCount - 1, lowerFrame + 1);
    const blend = framePosition - lowerFrame;
    currentFrame = Math.round(framePosition);

    const lowerImage = requestFrame(lowerFrame);
    const upperImage = requestFrame(upperFrame);
    if (lowerImage.complete && lowerImage.naturalWidth) {
      drawFrame(
        lowerImage,
        upperImage.complete && upperImage.naturalWidth ? upperImage : null,
        blend
      );
    } else if (upperImage.complete && upperImage.naturalWidth) {
      drawFrame(upperImage, null, 0);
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
