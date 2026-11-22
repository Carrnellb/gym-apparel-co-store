/* ==========================================================================
   Gym Apparel CO. Online Store - small JavaScript enhancements
   Author: Carrnell Baskerville | SDC260 Project Milestone 2 | November 21, 2026

   The site still works if this file does not load: links and forms work,
   and the hero video shows the browser's own controls instead.
   All looping motion on the site is CSS (see css/styles.css, section 9).
   ========================================================================== */
(function () {
    "use strict";

    // Lets the stylesheet know JavaScript is running (used to show the video buttons)
    document.documentElement.classList.add("js");

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var motionToggle = document.getElementById("motion-toggle");

    /* 1. Hero logo animation: Pause/Play and Sound buttons
       Browsers only allow a video to start on its own if it is muted, so the
       animation starts silent and the visitor chooses to turn the sound on. */
    var video = document.querySelector(".hero-video");

    if (video) {
        var playBtn = document.querySelector('[data-video="play"]');
        var soundBtn = document.querySelector('[data-video="sound"]');

        video.removeAttribute("controls");
        video.muted = true;

        var updatePlayLabel = function () {
            if (video.ended) {
                playBtn.textContent = "Replay";
            } else if (video.paused) {
                playBtn.textContent = "Play";
            } else {
                playBtn.textContent = "Pause";
            }
        };

        playBtn.addEventListener("click", function () {
            if (video.paused || video.ended) {
                video.play();
            } else {
                video.pause();
            }
        });

        soundBtn.addEventListener("click", function () {
            video.muted = !video.muted;
            soundBtn.textContent = video.muted ? "Sound on" : "Sound off";
            soundBtn.classList.toggle("is-active", !video.muted);
            if (!video.muted && (video.paused || video.ended)) {
                video.play();
            }
        });

        video.addEventListener("play", updatePlayLabel);
        video.addEventListener("pause", updatePlayLabel);
        video.addEventListener("ended", updatePlayLabel);

        // Autoplay only for visitors who have not asked their device to reduce motion
        if (!reduceMotion) {
            var attempt = video.play();
            if (attempt && attempt.catch) {
                attempt.catch(updatePlayLabel);
            }
        }
        updatePlayLabel();

        // The "Pause motion" switch also pauses the video
        if (motionToggle) {
            motionToggle.addEventListener("change", function () {
                if (motionToggle.checked) {
                    video.pause();
                }
            });
        }
    }

    /* 2. Demo forms (email sign-up, contact, checkout)
       Nothing is sent anywhere. The form either shows a thank-you message
       or, for checkout, moves on to the confirmation page. */
    var forms = document.querySelectorAll("form[data-demo-form]");

    Array.prototype.forEach.call(forms, function (form) {
        form.addEventListener("submit", function (event) {
            event.preventDefault();

            var next = form.getAttribute("data-next");
            if (next) {
                window.location.href = next;
                return;
            }

            var status = form.querySelector(".form-status");
            if (status) {
                status.textContent = form.getAttribute("data-success") || "Thanks! (Demo only: nothing was sent.)";
            }
            form.reset();
        });
    });
}());
