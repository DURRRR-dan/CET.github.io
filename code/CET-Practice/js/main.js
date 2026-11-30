/* 所有页面共用一个入口。考试记录按用户和考试 ID 单独存储。 */
(() => {
  "use strict";
  const prefix = "cetPractice.v1.";
  const read = (key, fallback = null) => {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  };
  function write(key, value) {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); }
    catch { throw new Error("浏览器无法保存数据，请检查本地存储空间和浏览器设置。"); }
  }
  function user() {
    const session = read("session");
    if (!session?.loggedIn) return null;
    const account = read("users", []).find(item => item.id === session.id);
    return account ? {id: account.id, username: account.username} : null;
  }
  function requireUser() {
    const current = user();
    if (!current) location.replace("login.html?reason=required");
    return current;
  }
  const uid = () => crypto.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2));
  const paper = id => (window.CET_PAPERS || []).find(item => item.id === id);
  function records(userId) {
    if (user()?.id !== userId) return [];
    const start = prefix + "record." + userId + ".";
    const rows = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(start)) {
        const row = read(key.slice(prefix.length));
        if (row?.userId === userId) rows.push(row);
      }
    }
    return rows.sort((a,b) => b.finishedAt - a.finishedAt);
  }
  const draftKey = (userId, paperId) => "draft." + userId + "." + paperId;
  const draft = (userId, paperId) => user()?.id === userId ? read(draftKey(userId, paperId)) : null;
  function assertOwner(userId) {
    if (!userId || user()?.id !== userId) throw new Error("当前账户已更改，请重新进入试卷。");
  }
  function saveDraft(userId, paperId, value) {
    assertOwner(userId);
    write(draftKey(userId, paperId), value);
  }
  function clearDraft(userId, paperId) {
    assertOwner(userId);
    localStorage.removeItem(prefix + draftKey(userId, paperId));
  }
  function saveRecord(record) {
    assertOwner(record.userId);
    const key = "record." + record.userId + "." + record.id;
    if (!read(key)) write(key, record);
  }
  const formatDate = ms => new Date(ms).toLocaleString("zh-CN", {year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false});
  const paths = {
    book: '<path d="M3 4c3-1 6 0 9 2 3-2 6-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2zM12 6v15"/>',
    home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
    papers:'<rect x="6" y="3" width="14" height="17" rx="2"/><path d="M3 7v14M10 8h6m-6 4h6m-6 4h4"/>',
    chart:'<path d="M3 3v17h18M7 16v-4m5 4V8m5 8V5"/>',
    edit:'<path d="m4 16-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',
    file:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    award:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    play:'<path d="m7 4 13 8-13 8z"/>',
    cap:'<path d="m2 9 10-5 10 5-10 5zM6 12v5q6 5 12 0v-5m4-3v8"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-8 16-8 16 0"/>',
    lock:'<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>'
  };
  function icon(name, size=20) {
    return '<svg aria-hidden="true" class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+(paths[name] || paths.file)+'</svg>';
  }
  window.CET = {user, requireUser, records, paper, uid, draft, saveDraft, clearDraft, saveRecord, formatDate, icon, read, write};
  function renderShell() {
    const nav = [["home","index.html","首页","home"],["papers","papers.html","历年真题","papers"],["results","result.html","我的成绩","chart"]];
    const page = document.body.dataset.page;
    const header = document.getElementById("site-header");
    header.innerHTML = '<div class="nav-inner"><a class="brand" href="index.html" aria-label="CET Practice 首页"><img src="images/logo.svg" alt=""><strong>CET Practice</strong></a><nav class="main-nav" aria-label="主导航">'+nav.map(([key,href,label,symbol])=>'<a href="'+href+'" '+(page===key || (page==="exam" && key==="papers")?'aria-current="page"':'')+'>'+icon(symbol,17)+label+'</a>').join("")+'</nav><div class="account-nav"></div></div>';
    const current = user();
    const account = header.querySelector(".account-nav");
    if (current) {
      account.innerHTML = '<span class="account-name"></span><button type="button" class="btn btn-secondary nav-btn">退出登录</button>';
      account.querySelector("span").textContent = current.username;
      account.querySelector("button").onclick = () => {
        localStorage.removeItem(prefix+"session");
        location.replace("index.html");
      };
    } else {
      account.innerHTML = '<a class="btn btn-secondary nav-btn" href="login.html">登录</a><a class="btn btn-primary nav-btn" href="register.html">注册</a>';
    }
    document.getElementById("site-footer").innerHTML = '<div class="footer-inner"><span class="footer-brand">'+icon("book",17)+'<strong>CET Practice</strong><span>英语四级研习室</span></span><span>© 2026 CET Practice · 毕业设计课程项目</span></div>';
    document.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 18); });
  }
  renderShell();
  const initialUserId = user()?.id;
  function refreshSessionPage() {
    if (document.body.dataset.page === "exam") {
      const currentId = user()?.id;
      // 切换账户后先离开考试页，避免重新加载时给新账户创建同卷草稿。
      if (currentId !== initialUserId) location.replace(currentId ? "papers.html" : "login.html?reason=required");
      return;
    }
    location.reload();
  }
  window.addEventListener("storage", event => {
    if (event.key === prefix+"session" || event.key === null) refreshSessionPage();
  });
  window.addEventListener("pageshow", event => { if (event.persisted) refreshSessionPage(); });
})();
