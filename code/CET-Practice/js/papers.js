/* 首页和试卷列表共用相同的卡片，状态仅来自当前用户。 */
(() => {
  const current = CET.user();
  const history = current ? CET.records(current.id) : [];
  const grid = document.getElementById("paper-grid");
  const setNames = ["第一套", "第二套", "第三套"];
  for (const [index, paper] of window.CET_PAPERS.entries()) {
    const pending = current && CET.draft(current.id, paper.id);
    const done = history.some(record => record.paperId === paper.id);
    const state = pending ? "进行中" : done ? "已完成" : "未练习";
    const action = pending ? "继续练习" : done ? "再次练习" : "开始练习";
    const target = current ? "exam.html?paper="+encodeURIComponent(paper.id) : "login.html?reason=required";
    const card = document.createElement("article");
    card.className = "paper-card";
    card.innerHTML = '<div aria-hidden="true" class="paper-cover cover-'+(index+1)+'"><span class="cover-title">CET-4</span><span class="cover-date">2026 / 06</span><span class="sheet-art"><b>0'+(index+1)+'</b><i></i><i></i><i></i></span></div>'+
      '<div class="paper-body"><div class="card-heading"><h3>英语四级 · '+setNames[index]+'</h3><span class="paper-state '+(pending?"ongoing":done?"complete":"")+'">'+state+'</span></div>'+
      '<p class="paper-types">写作 · 听力 · 阅读 · 翻译</p><div class="paper-meta"><span>'+CET.icon("clock",15)+paper.duration+' 分钟</span><span>'+CET.icon("award",15)+'710 分</span></div>'+
      '<a class="btn paper-start" href="'+target+'" aria-label="'+action+'，'+setNames[index]+'">'+CET.icon("play",14)+action+'</a></div>';
    grid.appendChild(card);
  }
})();
