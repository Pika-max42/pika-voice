// 版本信息集中在 release.json：每次发版只改这一个文件，页面自动跟着变。
(function () {
  var FALLBACK = {
    version: "2.3.1",
    size: 0,
    sha256: "",
    date: "",
    url: "",
    notes: "",
    changelog: []
  };

  function human(bytes) {
    if (!bytes) return "";
    var gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return gb.toFixed(2) + " GB";
    return Math.round(bytes / (1024 * 1024)) + " MB";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderLog(list) {
    var box = document.getElementById("changelog");
    if (!box || !list || !list.length) return;
    box.innerHTML = list.map(function (v, i) {
      var items = (v.items || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
      var badge = i === 0 ? "<span>最新</span>" : (v.date ? "<span>" + esc(v.date) + "</span>" : "");
      return '<article class="log-item"><div class="log-head"><b>v' + esc(v.version) + "</b>" + badge +
        "</div><ul>" + items + "</ul></article>";
    }).join("");
  }

  function apply(release) {
    var r = Object.assign({}, FALLBACK, release || {});
    var meta = "v" + r.version;
    if (r.size) meta += " · " + human(r.size);
    if (r.date) meta += " · " + r.date;
    var m1 = document.getElementById("dl-meta");
    var m2 = document.getElementById("dl-meta-2");
    if (m1) m1.textContent = meta;
    if (m2) m2.textContent = "v" + r.version + " · Windows 10/11 · 一键安装";
    var sha = document.getElementById("dl-sha");
    if (sha) sha.textContent = r.sha256 || "见安装包同目录的 SHA256.txt";
    var ver = document.getElementById("foot-ver");
    if (ver) ver.textContent = "v" + r.version;
    [document.getElementById("dl-btn"), document.getElementById("dl-btn-2")].forEach(function (a) {
      if (!a) return;
      if (r.url) {
        a.href = r.url;
        a.setAttribute("download", "");
      } else {
        a.href = "#download";
        a.title = "下载地址还没配置，请稍后再试";
      }
    });
    var mir = document.getElementById("dl-mirror");
    if (mir && r.mirror) mir.href = r.mirror;
    var box = document.getElementById("dl-parts");
    if (box && r.parts && r.parts.length) {
      box.innerHTML = r.parts.map(function (u, i) {
        var n = "part0" + (i + 1) + ".bin";
        return '<li><a href="' + esc(u) + '" rel="noopener">' + n + "</a></li>";
      }).join("");
    }
    renderLog(r.changelog);
  }

  fetch("release.json", { cache: "no-store" })
    .then(function (res) { return res.ok ? res.json() : null; })
    .then(function (data) { apply(data); })
    .catch(function () { apply(null); });
})();
