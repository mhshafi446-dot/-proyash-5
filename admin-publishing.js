(() => {
  "use strict";

  const admin = window.PROYAHH5Admin;
  if (!admin) {
    console.error("PROYASH-5 admin authentication module was not loaded.");
    return;
  }

  const style = document.createElement("style");
  style.textContent = [
    ".ap-backdrop{position:fixed;inset:0;z-index:1200;background:rgba(4,12,27,.78);backdrop-filter:blur(8px);display:grid;place-items:center;padding:18px;overflow:auto}",
    ".ap-backdrop[hidden],.ap-open-button[hidden]{display:none!important}",
    ".ap-panel{width:min(900px,100%);max-height:94vh;overflow:auto;background:var(--paper,#f6f5f0);color:var(--ink,#101d32);border-radius:22px;box-shadow:0 30px 100px #0007;padding:clamp(18px,3vw,30px)}",
    ".ap-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:20px}",
    ".ap-head h2{margin:4px 0;font-size:clamp(22px,4vw,30px);color:var(--navy,#0b1832)}",
    ".ap-muted{font-size:12px;color:var(--muted,#657184);line-height:1.6}",
    ".ap-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}",
    ".ap-btn{border:0;border-radius:10px;padding:10px 13px;font-size:11px;font-weight:800;background:var(--navy,#0b1832);color:#fff}",
    ".ap-btn.secondary{background:#e7eaf0;color:#18263b}",
    ".ap-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}",
    ".ap-card{background:var(--white,#fff);border:1px solid var(--line,#e4e5e2);border-radius:15px;padding:17px;min-width:0}",
    ".ap-card h3{font-size:15px;margin:0 0 5px;color:var(--navy,#0b1832)}",
    ".ap-field{display:flex;flex-direction:column;gap:6px;margin:12px 0}",
    ".ap-field label{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted,#657184)}",
    ".ap-field input,.ap-field textarea{width:100%;border:1px solid #d8dee7;border-radius:9px;padding:10px 11px;background:#fff;color:#16243a;font:inherit;font-size:12px}",
    ".ap-field textarea{min-height:92px;resize:vertical}",
    ".ap-hint{font-size:10px;color:#778396;line-height:1.5;margin:7px 0 12px}",
    ".ap-status{min-height:20px;font-size:11px;color:#52775f;margin:12px 0}",
    ".ap-list{display:grid;gap:8px;margin-top:12px}",
    ".ap-list-item{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--white,#fff);border:1px solid var(--line,#e4e5e2);border-radius:11px}",
    ".ap-list-item>div{min-width:0;flex:1}",
    ".ap-list-item strong{display:block;font-size:11px;overflow-wrap:anywhere}",
    ".ap-list-item small{display:block;font-size:9px;color:var(--muted,#657184);margin-top:3px}",
    ".ap-delete{border:1px solid #e7c6c6;color:#9a3c3c;background:#fff;border-radius:8px;padding:7px 9px;font-size:10px;font-weight:800}",
    ".ap-open-button{position:fixed;right:18px;bottom:18px;z-index:1100;border:0;border-radius:999px;background:#0b1832;color:#fff;padding:12px 16px;font-size:11px;font-weight:850;box-shadow:0 8px 30px #0004}",
    ".ap-photo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
    ".ap-photo-grid .community-photo-card{min-width:0}",
    ".ap-video-frame{width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#0b1832;display:block}",
    ".ap-empty{padding:24px;text-align:center;border:1px dashed #bfc7d3;border-radius:12px;color:#6e7989;font-size:12px;line-height:1.6}",
    "@media(max-width:680px){.ap-grid{grid-template-columns:1fr}.ap-head{flex-direction:column}.ap-actions{width:100%;justify-content:flex-start}.ap-list-item{align-items:flex-start}.ap-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}",
    ":root{--paper:#f7f7f3;--navy:#102744;--navy2:#17385f;--blue:#315f9d;--gold:#d9b86d;--gold2:#f3e6c5;--line:#e5e7eb;--muted:#68768b;--shadow:0 16px 44px rgba(15,35,64,.10)}",
    "body{-webkit-tap-highlight-color:transparent}",
    "button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #d9b86d;outline-offset:3px}",
    ".ap-retention-note{margin:11px 0;padding:11px 12px;border:1px solid #e8dfc8;border-radius:11px;background:#fbf7eb;color:#68572f;font-size:10px;line-height:1.6}",
    ".mobile-dock{display:none}",
    "@media(max-width:760px){body{padding-bottom:calc(82px + env(safe-area-inset-bottom))}.mobile-dock{position:fixed;z-index:1050;left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom));display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;padding:7px;background:rgba(15,35,62,.96);border:1px solid rgba(255,255,255,.13);border-radius:19px;box-shadow:0 12px 34px rgba(4,14,31,.28);backdrop-filter:blur(16px)}.mobile-dock a{display:flex;min-width:0;min-height:52px;flex-direction:column;align-items:center;justify-content:center;gap:4px;border-radius:12px;color:#d8e1ed;font-size:9px;font-weight:750;letter-spacing:.01em}.mobile-dock .dock-icon{font-size:18px;line-height:1}.mobile-dock a[aria-current=page]{background:#e5c77d;color:#172840}.ap-open-button{right:14px;bottom:calc(82px + env(safe-area-inset-bottom));min-height:44px}.ap-panel{max-height:calc(100dvh - 18px);padding:16px;border-radius:18px}.ap-grid{grid-template-columns:1fr}.ap-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ap-btn,.ap-delete{min-height:44px}.ap-field input,.ap-field textarea{font-size:16px}.section{scroll-margin-top:84px}.course-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.course-card{padding:16px;min-height:185px;border-radius:16px}.course-card h3{font-size:14px;line-height:1.35}.course-card p{font-size:11px}.gallery-category-grid{grid-template-columns:1fr;gap:12px}.gallery-category{padding:17px}.community-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.community-photo-card img{height:auto;aspect-ratio:1.05;object-fit:cover}#notes .resource-tools{flex-direction:column;align-items:stretch}#notes .resource-tools>*{width:100%}#notes .resource-item{gap:9px;padding:11px}#notes .resource-tag{font-size:8px}#videos .media-grid{grid-template-columns:1fr}.hero-grid{padding-top:44px;padding-bottom:42px}.hero h1{font-size:clamp(38px,11vw,54px)}.logo-stage{min-height:265px}.logo-orbit{width:min(260px,82vw)}.logo-card{width:min(210px,68vw)}.section{padding:52px 0}.ap-retention-note{font-size:11px}}",
    "@media(max-width:390px){.course-grid{grid-template-columns:1fr}.community-photo-grid{gap:7px}.gallery-category{padding:14px}.mobile-dock{left:6px;right:6px;gap:2px;padding:6px}.mobile-dock a{font-size:8px}}"
  ].join("");
  document.head.append(style);

  const backdrop = document.createElement("div");
  backdrop.id = "proyash5-admin-dashboard";
  backdrop.className = "ap-backdrop";
  backdrop.hidden = true;
  backdrop.innerHTML =
    '<section class="ap-panel" role="dialog" aria-modal="true" aria-labelledby="ap-title">' +
      '<header class="ap-head">' +
        '<div><span class="category-kicker">Restricted administrator tools</span><h2 id="ap-title">Publishing dashboard</h2><p class="ap-muted">Published items are visible to everyone. Only this authenticated admin session can publish or delete them.</p></div>' +
        '<div class="ap-actions"><button class="ap-btn secondary" type="button" data-action="close">Close</button><button class="ap-btn" type="button" data-action="signout">Sign out</button></div>' +
      '</header>' +
      '<div class="ap-grid">' +
        '<form class="ap-card" id="ap-photo-form">' +
          '<h3>Publish a photo</h3><p class="ap-muted">Upload an official photo to the Admin-curated gallery.</p>' +
          '<div class="ap-field"><label for="ap-photo-title">Photo title</label><input id="ap-photo-title" name="title" maxlength="120" required></div>' +
          '<div class="ap-field"><label for="ap-photo-description">Caption (optional)</label><textarea id="ap-photo-description" name="description" maxlength="500"></textarea></div>' +
          '<div class="ap-field"><label for="ap-photo-file">Select photo</label><input id="ap-photo-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" required></div>' +
          '<p class="ap-hint">JPG, PNG, WEBP, GIF or AVIF · maximum 6 MB.</p>' +
          '<button class="ap-btn" type="submit">Publish photo</button>' +
        '</form>' +
        '<form class="ap-card" id="ap-video-form">' +
          '<h3>Add a video</h3><p class="ap-muted">Use a YouTube video link. The site will display an embedded player.</p>' +
          '<div class="ap-field"><label for="ap-video-title">Video title</label><input id="ap-video-title" name="title" maxlength="120" required></div>' +
          '<div class="ap-field"><label for="ap-video-url">YouTube URL</label><input id="ap-video-url" name="video_url" type="url" placeholder="https://youtu.be/..." required></div>' +
          '<div class="ap-field"><label for="ap-video-description">Description (optional)</label><textarea id="ap-video-description" name="description" maxlength="5000"></textarea></div>' +
          '<p class="ap-hint">The video itself stays hosted on YouTube, so there is no large video upload to manage.</p>' +
          '<button class="ap-btn" type="submit">Publish video</button>' +
        '</form>' +
        '<form class="ap-card" id="ap-notice-form">' +
          '<h3>Publish a notice</h3><p class="ap-muted">Create an official announcement for the public notice board.</p>' +
          '<div class="ap-field"><label for="ap-notice-title">Notice title</label><input id="ap-notice-title" name="title" maxlength="120" required></div>' +
          '<div class="ap-field"><label for="ap-notice-description">Notice details</label><textarea id="ap-notice-description" name="description" maxlength="5000" required></textarea></div>' +
          '<button class="ap-btn" type="submit">Publish notice</button>' +
        '</form>' +
        '<section class="ap-card"><h3>Published content</h3><p class="ap-muted">Remove an item from the public website here.</p><div class="ap-retention-note">15-day auto-delete: public Study Notes, administrator-published videos and official notices. Community Photos, Admin-curated photos and permanent course materials are kept.</div><div class="ap-list" id="ap-content-list"><div class="ap-empty">Loading published content…</div></div></section>' +
      '</div>' +
      '<p class="ap-status" id="ap-status" role="status" aria-live="polite"></p>' +
    '</section>';
  document.body.append(backdrop);

  const openButton = document.createElement("button");
  openButton.type = "button";
  openButton.className = "ap-open-button";
  openButton.textContent = "Admin publishing";
  openButton.hidden = true;
  document.body.append(openButton);

  // A compact bottom navigation makes the most-used sections reachable on phones.
  const mobileDock = document.createElement("nav");
  mobileDock.className = "mobile-dock";
  mobileDock.setAttribute("aria-label", "Quick navigation");
  const dockItems = [
    { href: "#courses", icon: "▦", label: "Courses" },
    { href: "#notes", icon: "▤", label: "Study Notes" },
    { href: "#gallery", icon: "▧", label: "Photos" },
    { href: "#notices", icon: "✦", label: "Notices" }
  ];
  dockItems.forEach((item, index) => {
    const link = document.createElement("a");
    link.href = item.href;
    if (index === 0) link.setAttribute("aria-current", "page");
    const glyph = document.createElement("span");
    glyph.className = "dock-icon";
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = item.icon;
    const label = document.createElement("span");
    label.textContent = item.label;
    link.append(glyph, label);
    link.addEventListener("click", () => {
      mobileDock.querySelectorAll("a").forEach((entry) => entry.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "page");
      document.getElementById("navlinks")?.classList.remove("open");
    });
    mobileDock.append(link);
  });
  document.body.append(mobileDock);

  function notify(message, isError = false) {
    const status = document.getElementById("ap-status");
    if (status) {
      status.textContent = message;
      status.style.color = isError ? "#a53a3a" : "#52775f";
    }
    const toast = document.getElementById("toast");
    if (toast) {
      toast.textContent = message;
      toast.classList.add("show");
      window.clearTimeout(window.__proyash5AdminToastTimer);
      window.__proyash5AdminToastTimer = window.setTimeout(() => toast.classList.remove("show"), 4000);
    }
  }

  function showPanel() {
    if (!admin.isAuthenticated()) return;
    document.getElementById("admin-login-modal")?.classList.remove("open");
    backdrop.hidden = false;
    openButton.hidden = true;
    document.body.style.overflow = "hidden";
    loadAdminList();
  }
  function closePanel() {
    backdrop.hidden = true;
    openButton.hidden = !admin.isAuthenticated();
    document.body.style.overflow = "";
  }
  function showEmpty(container, message) {
    const empty = document.createElement("div");
    empty.className = "ap-empty";
    empty.textContent = message;
    container.append(empty);
  }
  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function formatDate(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" });
  }
  function youtubeId(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      let id = "";
      if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] || "";
      else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(host)) {
        id = url.searchParams.get("v") || "";
        if (!id) {
          const parts = url.pathname.split("/").filter(Boolean);
          if (["embed", "shorts", "live"].includes(parts[0])) id = parts[1] || "";
        }
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
    } catch { return ""; }
  }
  async function parseResponse(response) {
    let result = {};
    try { result = await response.json(); } catch { /* handled below */ }
    if (!response.ok || !result.ok) {
      if (response.status === 401) admin.signOut();
      throw new Error(result.error || "The request failed. Please try again.");
    }
    return result;
  }
  let publicContentRequestInFlight = false;
  async function loadPublicContent() {
    if (publicContentRequestInFlight) return;
    publicContentRequestInFlight = true;
    try {
      const response = await admin.publicRequest("/content");
      const result = await parseResponse(response);
      renderPublicContent(Array.isArray(result.items) ? result.items : []);
    } catch (error) {
      console.warn("Admin-published content could not be loaded:", error);
    } finally {
      publicContentRequestInFlight = false;
    }
  }
  let lastPublicContentSignature = null;
  function renderPublicContent(items) {
    const signature = JSON.stringify(items.map(item => ({
      id: item.id, kind: item.kind, title: item.title,
      description: item.description, storage_path: item.storage_path,
      video_url: item.video_url, created_at: item.created_at
    })));
    if (signature === lastPublicContentSignature) return;
    lastPublicContentSignature = signature;
    const photos = items.filter(item => item.kind === "photo");
    const videos = items.filter(item => item.kind === "video");
    const notices = items.filter(item => item.kind === "notice");

    const photoGrid = document.getElementById("admin-photo-grid");
    if (photoGrid) {
      photoGrid.className = "ap-photo-grid";
      photoGrid.replaceChildren();
      if (!photos.length) showEmpty(photoGrid, "No official photos have been published yet.");
      photos.forEach(item => {
        const card = createElement("article", "community-photo-card");
        const link = createElement("a");
        link.href = item.media_url || "#";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        const image = createElement("img");
        image.src = item.media_url || "";
        image.alt = item.title || "Official photo";
        image.loading = "lazy";
        image.decoding = "async";
        link.append(image);
        const caption = createElement("div", "photo-caption", item.title || "Official photo");
        const description = createElement("div", "photo-meta", item.description || "Administrator-published photo");
        card.append(link, caption, description);
        photoGrid.append(card);
      });
    }

    const videoGrid = document.querySelector("#videos .media-grid");
    if (videoGrid) {
      videoGrid.replaceChildren();
      if (!videos.length) showEmpty(videoGrid, "No videos have been published yet.");
      videos.forEach(item => {
        const card = createElement("article", "paper-card media-card");
        const art = createElement("div", "media-art");
        const id = youtubeId(item.video_url || "");
        if (id) {
          const frame = createElement("iframe", "ap-video-frame");
          frame.src = "https://www.youtube-nocookie.com/embed/" + id;
          frame.title = item.title || "PROYASH-5 video";
          frame.loading = "lazy";
          frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
          frame.allowFullscreen = true;
          frame.referrerPolicy = "strict-origin-when-cross-origin";
          art.append(frame);
        }
        const body = createElement("div", "media-card-body");
        body.append(createElement("h3", "", item.title || "Video"));
        body.append(createElement("p", "", item.description || "Administrator-published video."));
        const meta = createElement("div", "media-meta");
        meta.append(createElement("span", "", "Video library"), createElement("span", "admin-only", "ADMIN PUBLISHES"));
        body.append(meta);
        card.append(art, body);
        videoGrid.append(card);
      });
    }

    const noticeGrid = document.querySelector("#notices .notice-grid");
    if (noticeGrid) {
      noticeGrid.replaceChildren();
      if (!notices.length) showEmpty(noticeGrid, "There are no official notices at the moment.");
      notices.forEach(item => {
        const card = createElement("article", "official-notice");
        const icon = createElement("div", "notice-symbol", "✦");
        const copy = createElement("div");
        copy.append(createElement("h3", "", item.title || "Official notice"));
        copy.append(createElement("p", "", item.description || ""));
        copy.append(createElement("small", "", "PUBLISHED BY ADMIN" + (formatDate(item.created_at) ? " · " + formatDate(item.created_at) : "")));
        card.append(icon, copy);
        noticeGrid.append(card);
      });
    }

    const stripText = document.querySelector(".notice-strip .notice-text");
    const stripDate = document.querySelector(".notice-strip .notice-date");
    if (stripText) stripText.textContent = notices.length ? notices[0].title : "No new official notices.";
    if (stripDate) stripDate.textContent = notices.length ? formatDate(notices[0].created_at) : "";
  }
  async function loadAdminList() {
    const list = document.getElementById("ap-content-list");
    if (!list) return;
    list.replaceChildren();
    try {
      const response = await admin.publicRequest("/content");
      const result = await parseResponse(response);
      const items = Array.isArray(result.items) ? result.items : [];
      if (!items.length) {
        showEmpty(list, "Nothing has been published yet.");
        return;
      }
      items.forEach(item => {
        const row = createElement("div", "ap-list-item");
        const info = createElement("div");
        info.append(createElement("strong", "", item.title || item.kind));
        info.append(createElement("small", "", item.kind.toUpperCase() + (formatDate(item.created_at) ? " · " + formatDate(item.created_at) : "")));
        const remove = createElement("button", "ap-delete", "Delete");
        remove.type = "button";
        remove.addEventListener("click", async () => {
          if (!window.confirm("Delete this published item? It will disappear from the public website.")) return;
          remove.disabled = true;
          remove.textContent = "Deleting…";
          try {
            const response = await admin.request("/admin/content?id=" + encodeURIComponent(item.id), { method: "DELETE" });
            await parseResponse(response);
            await loadPublicContent();
            await loadAdminList();
            notify("Published item deleted.");
          } catch (error) {
            notify(error.message || "Could not delete the item.", true);
            remove.disabled = false;
            remove.textContent = "Delete";
          }
        });
        row.append(info, remove);
        list.append(row);
      });
    } catch (error) {
      showEmpty(list, error.message || "Could not load published items.");
    }
  }

  async function submitForm(form, buildRequest, successMessage) {
    const button = form.querySelector('button[type="submit"]');
    const oldText = button ? button.textContent : "";
    if (button) { button.disabled = true; button.textContent = "Publishing…"; }
    try {
      const request = buildRequest();
      const response = await admin.request("/admin/content", request);
      await parseResponse(response);
      form.reset();
      await loadPublicContent();
      await loadAdminList();
      notify(successMessage);
    } catch (error) {
      notify(error.message || "Publishing failed.", true);
    } finally {
      if (button) { button.disabled = false; button.textContent = oldText; }
    }
  }

  document.getElementById("ap-photo-form").addEventListener("submit", event => {
    event.preventDefault();
    submitForm(event.currentTarget, () => {
      const data = new FormData(event.currentTarget);
      data.set("kind", "photo");
      return { method: "POST", body: data };
    }, "Photo published to the Admin-curated gallery.");
  });
  document.getElementById("ap-video-form").addEventListener("submit", event => {
    event.preventDefault();
    submitForm(event.currentTarget, () => ({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "video",
        title: document.getElementById("ap-video-title").value.trim(),
        video_url: document.getElementById("ap-video-url").value.trim(),
        description: document.getElementById("ap-video-description").value.trim()
      })
    }), "Video published.");
  });
  document.getElementById("ap-notice-form").addEventListener("submit", event => {
    event.preventDefault();
    submitForm(event.currentTarget, () => ({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "notice",
        title: document.getElementById("ap-notice-title").value.trim(),
        description: document.getElementById("ap-notice-description").value.trim()
      })
    }), "Notice published to the public notice board.");
  });

  backdrop.querySelector('[data-action="close"]').addEventListener("click", closePanel);
  backdrop.querySelector('[data-action="signout"]').addEventListener("click", () => admin.signOut());
  backdrop.addEventListener("click", event => { if (event.target === backdrop) closePanel(); });
  openButton.addEventListener("click", showPanel);

  window.addEventListener("proyash5:refresh-public-content", loadPublicContent);
  window.addEventListener("proyash5:admin-login", showPanel);
  window.addEventListener("proyash5:admin-logout", () => {
    backdrop.hidden = true;
    openButton.hidden = true;
    document.body.style.overflow = "";
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadPublicContent, { once: true });
  } else {
    loadPublicContent();
  }
})();