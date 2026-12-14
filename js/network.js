/*
    Author:  Carrnell Baskerville
    Date:    December 13, 2026 (last updated)
    Course:  SDC260 Web Interface Design - Project 5.5 Grand Opening (Milestone 5)
    File:    js/network.js
    Purpose: Runs the Network Connection Test page (network.html). It reads the page's own
             address (window.location) to show the local host name, communication port and
             transmission protocol; it saves every launch in a cookie (gacLastLaunch) so the
             next visit can show the last time the site was launched; and while the page is
             served by a live server it re-reads every value once a second and asks the server
             for a response every 5 seconds, so all telemetry updates on its own.
*/

"use strict";

(function () {
    const section = document.getElementById("net-test");
    if (!section) { return; }                       // only run on network.html

    // ---- Settings ---------------------------------------------------------------
    const LAUNCH_KEY = "gacLastLaunch";             // cookie name (localStorage backup for file:)
    const COOKIE_DAYS = 30;                         // keep the launch history for 30 days
    const DEFAULT_PORTS = { "http:": "80", "https:": "443" };
    const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1", "[::1]"];
    const PING_EVERY = 5;                           // seconds between server checks
    const LOG_SIZE = 6;                             // connection log keeps the last 6 checks

    const $ = (id) => document.getElementById(id);
    const launchedAt = new Date();
    let checks = 0;
    let lastPing = null;                            // { ok, ms, status, time }
    let ticks = 0;

    // ---- Date helpers -------------------------------------------------------------
    function formatDate(date) {
        return date.toLocaleString("en-US", {
            weekday: "short", month: "short", day: "numeric", year: "numeric",
            hour: "numeric", minute: "2-digit", second: "2-digit"
        });
    }

    function formatUptime(totalSeconds) {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return (h ? h + " h " : "") + (h || m ? m + " min " : "") + s + " s";
    }

    // ---- Cookie helpers (with a localStorage backup) -------------------------------
    // Chrome blocks cookies on file: pages, so the static-file mode falls back to localStorage.
    function readLaunch() {
        const match = document.cookie.split("; ").find((part) => part.startsWith(LAUNCH_KEY + "="));
        if (match) { return decodeURIComponent(match.split("=")[1]); }
        try { return localStorage.getItem(LAUNCH_KEY); } catch (err) { return null; }
    }

    function saveLaunch(isoText) {
        const path = location.pathname.replace(/[^/]*$/, "") || "/";   // this site's folder only
        document.cookie = LAUNCH_KEY + "=" + encodeURIComponent(isoText) +
            "; max-age=" + (COOKIE_DAYS * 86400) + "; path=" + path + "; SameSite=Lax";
        try { localStorage.setItem(LAUNCH_KEY, isoText); } catch (err) { /* storage blocked */ }
    }

    function clearLaunch() {
        const path = location.pathname.replace(/[^/]*$/, "") || "/";
        document.cookie = LAUNCH_KEY + "=; max-age=0; path=" + path;
        try { localStorage.removeItem(LAUNCH_KEY); } catch (err) { /* storage blocked */ }
    }

    // ---- Read the address the page was opened from -----------------------------------
    function readAddress() {
        const protocol = location.protocol;                      // "http:", "https:" or "file:"
        const live = protocol === "http:" || protocol === "https:";
        const host = location.hostname;
        let hostType = "No host: the page was opened as a static file";
        if (live && LOCAL_HOSTS.includes(host)) { hostType = "Local server on this computer (loopback address)"; }
        else if (live) { hostType = "Public web host on the internet"; }

        const port = location.port || DEFAULT_PORTS[protocol] || "";
        let portNote = "No port: no server is involved";
        if (location.port) { portNote = "Set in the address by the server"; }
        else if (port) { portNote = "Default port for " + protocol.replace(":", "").toUpperCase(); }

        const protocolNames = {
            "http:": "Hypertext Transfer Protocol",
            "https:": "HTTP Secure (encrypted with TLS)",
            "file:": "Local file system (no network transfer)"
        };
        return {
            live, host, hostType, port, portNote,
            protocol: protocol.replace(":", "").toUpperCase(),
            protocolNote: protocolNames[protocol] || "Other protocol",
            origin: live ? location.origin : location.href.split("?")[0]
        };
    }

    // ---- Ask the server for this page again and time the answer ------------------------
    async function pingServer() {
        const start = performance.now();
        try {
            const response = await fetch(location.pathname + "?ping=" + Date.now(), { method: "HEAD", cache: "no-store" });
            lastPing = { ok: response.ok, ms: Math.round(performance.now() - start), status: response.status, time: new Date() };
        } catch (err) {
            lastPing = { ok: false, ms: null, status: "no answer", time: new Date() };
        }
        addLog();
    }

    // ---- Connection log ----------------------------------------------------------
    function addLog() {
        checks += 1;
        const info = readAddress();
        const item = document.createElement("li");
        const time = new Date().toLocaleTimeString("en-US");
        let text;
        if (!info.live) { text = "Static file: no server to contact"; }
        else if (lastPing && lastPing.ok) { text = info.protocol + " " + lastPing.status + " from " + info.host + ":" + info.port + " in " + lastPing.ms + " ms"; }
        else { text = "Server did not answer (" + (lastPing ? lastPing.status : "unknown") + ")"; }
        item.innerHTML = "<time>" + time + "</time> <span></span>";
        item.querySelector("span").textContent = text;
        item.className = info.live && lastPing && lastPing.ok ? "is-ok" : (info.live ? "is-bad" : "is-static");
        const log = $("net-log");
        log.prepend(item);
        while (log.children.length > LOG_SIZE) { log.lastElementChild.remove(); }
    }

    // ---- Paint every reading on the page --------------------------------------------
    function render() {
        const info = readAddress();
        const now = new Date();
        const online = navigator.onLine;

        // Status banner and page mode (the CSS colors the page from data-mode)
        let mode = "static";
        let label = "STATIC FILE MODE: NO SERVER DETECTED";
        let detail = "Opened straight from the folder. Launch it with VS Code Live Preview to connect.";
        if (info.live && !online) {
            mode = "lost"; label = "NETWORK LOST: BROWSER IS OFFLINE";
            detail = "The browser reports no network. Readings will resume when it reconnects.";
        } else if (info.live && lastPing && !lastPing.ok) {
            mode = "lost"; label = "SERVER NOT RESPONDING";
            detail = "The last request to " + info.host + " got no answer. Is Live Preview still running?";
        } else if (info.live) {
            mode = "live"; label = "NETWORK CONNECTION ESTABLISHED";
            detail = (LOCAL_HOSTS.includes(info.host) ? "Served locally by " : "Served publicly by ") +
                info.host + " on port " + info.port + " over " + info.protocol + ".";
        }
        section.dataset.mode = mode;
        if ($("net-status").textContent !== label) {          // only announce real changes
            $("net-status").textContent = label;
            $("net-status-detail").textContent = detail;
        }

        // The four required readings
        $("net-host").textContent = info.host || "None";
        $("net-host-type").textContent = info.hostType;
        $("net-port").textContent = info.port || "None";
        $("net-port-note").textContent = info.portNote;
        $("net-protocol").textContent = info.protocol;
        $("net-protocol-note").textContent = info.protocolNote;

        // Session readings
        $("net-clock").textContent = formatDate(now);
        $("net-this").textContent = formatDate(launchedAt);
        $("net-uptime").textContent = formatUptime(Math.floor((now - launchedAt) / 1000));
        $("net-online").textContent = online ? "Yes" : "No";
        $("net-latency").textContent = !info.live ? "Not available (static file)" :
            (lastPing ? (lastPing.ok ? lastPing.status + " OK in " + lastPing.ms + " ms" : "No answer") : "Checking...");
        $("net-checks").textContent = String(checks);
        $("net-origin").textContent = info.origin;
    }

    // ---- Last Time Launched ----------------------------------------------------------
    function showLastLaunch(previousIso) {
        if (previousIso) {
            $("net-last").textContent = formatDate(new Date(previousIso));
            $("net-last-note").textContent = "Read from the gacLastLaunch cookie saved on the previous launch";
        } else {
            $("net-last").textContent = "First launch";
            $("net-last-note").textContent = "No earlier launch saved yet. Refresh to see this launch here.";
        }
    }

    // ---- Start-up ------------------------------------------------------------------
    const previous = readLaunch();                // read BEFORE saving, so it shows the earlier launch
    showLastLaunch(previous);
    saveLaunch(launchedAt.toISOString());

    render();
    if (readAddress().live) { pingServer().then(render); } else { addLog(); }

    // Refresh every reading once a second; contact the server every PING_EVERY seconds
    setInterval(() => {
        ticks += 1;
        if (readAddress().live && ticks % PING_EVERY === 0) { pingServer().then(render); }
        render();
    }, 1000);

    // React right away when the network drops or comes back
    window.addEventListener("online", () => { pingServer().then(render); });
    window.addEventListener("offline", () => { addLog(); render(); });

    // Buttons
    $("net-run").addEventListener("click", () => {
        if (readAddress().live) { pingServer().then(render); } else { addLog(); render(); }
    });
    $("net-clear").addEventListener("click", () => {
        clearLaunch();
        showLastLaunch(null);
        $("net-last-note").textContent = "Launch history cleared. The next refresh starts a new history.";
    });
}());
