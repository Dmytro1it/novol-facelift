(function () {
  const header = document.getElementById("siteHeader");
  const searchPopup = document.getElementById("searchPopup");
  const searchBackdrop = document.querySelector(".search-backdrop");
  const mobileMenu = document.getElementById("mobileMenu");
  const accountMenu = document.getElementById("accountMenu");
  const popupInput = document.getElementById("popupSearch");

  const panels = {
    search: [searchPopup, searchBackdrop],
    menu: [mobileMenu],
    account: [accountMenu],
  };

  function anyOpen() {
    return document.querySelector(".drawer.is-open, .search-popup.is-open");
  }

  function closeAll() {
    Object.values(panels).flat().forEach((el) => el && el.classList.remove("is-open"));
    document.body.classList.remove("is-locked");
  }

  function openPanel(name) {
    closeAll();
    (panels[name] || []).forEach((el) => el && el.classList.add("is-open"));
    if (name !== "search" || window.matchMedia("(max-width: 47.99rem)").matches) {
      document.body.classList.add("is-locked");
    }
    if (name === "search" && popupInput) {
      setTimeout(() => popupInput.focus(), 50);
    }
  }

  document.addEventListener("click", (event) => {
    const openBtn = event.target.closest("[data-open]");
    if (openBtn) {
      event.preventDefault();
      openPanel(openBtn.getAttribute("data-open"));
      return;
    }

    const closeBtn = event.target.closest("[data-close]");
    if (closeBtn) {
      event.preventDefault();
      closeAll();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && anyOpen()) closeAll();
  });

  document.querySelectorAll(".drawer-parent").forEach((button) => {
    button.addEventListener("click", () => {
      button.parentElement.classList.toggle("is-open");
    });
  });

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    const slides = [...slider.querySelectorAll("[data-hero-slide]")];
    const dots = [...slider.querySelectorAll("[data-hero-dots] button")];
    const video = slider.querySelector("[data-video-slide] video");
    const youtubeMount = document.getElementById("hero-youtube");
    let index = 0;
    let timer;
    let ytPlayer = null;
    let ytShouldPlay = false;

    function youtubePlay() {
      ytShouldPlay = true;
      if (ytPlayer && typeof ytPlayer.playVideo === "function") {
        ytPlayer.mute();
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      }
    }

    function youtubePause() {
      ytShouldPlay = false;
      if (ytPlayer && typeof ytPlayer.pauseVideo === "function") {
        ytPlayer.pauseVideo();
      }
    }

    function createYouTubePlayer() {
      if (!youtubeMount || ytPlayer || !window.YT || !window.YT.Player) return;
      ytPlayer = new window.YT.Player("hero-youtube", {
        videoId: "Imz0i_XEjoo",
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 0,
          mute: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          cc_load_policy: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: function (event) {
            event.target.mute();
            if (ytShouldPlay) {
              event.target.seekTo(0, true);
              event.target.playVideo();
            }
          },
          onStateChange: function (event) {
            if (event.data === window.YT.PlayerState.ENDED && ytShouldPlay) {
              event.target.seekTo(0, true);
              event.target.playVideo();
            }
          },
        },
      });
    }

    window.onYouTubeIframeAPIReady = createYouTubePlayer;
    if (!document.getElementById("yt-iframe-api")) {
      const tag = document.createElement("script");
      tag.id = "yt-iframe-api";
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
    if (window.YT && window.YT.Player) createYouTubePlayer();

    function isMediaSlide(slide) {
      return slide.hasAttribute("data-video-slide") || slide.hasAttribute("data-youtube-slide");
    }

    function playMediaIfNeeded() {
      if (video) {
        if (slides[index].hasAttribute("data-video-slide")) {
          video.currentTime = 0;
          const play = video.play();
          if (play && typeof play.catch === "function") play.catch(() => {});
        } else {
          video.pause();
        }
      }

      if (slides[index].hasAttribute("data-youtube-slide")) {
        youtubePlay();
      } else {
        youtubePause();
      }
    }

    function goTo(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
      playMediaIfNeeded();
      startTimer();
    }

    function startTimer() {
      clearInterval(timer);
      if (isMediaSlide(slides[index])) return;
      timer = setInterval(() => goTo(index + 1), 6000);
    }

    slider.querySelector("[data-hero-prev]").addEventListener("click", () => goTo(index - 1));
    slider.querySelector("[data-hero-next]").addEventListener("click", () => goTo(index + 1));
    dots.forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", startTimer);
    startTimer();
  }
})();
