/* 读取独立题库的分值。把分数换成百分单位相加，避免浮点数累积误差。 */
(function () {
  "use strict";

  function isSubjective(section) {
    return section.id === "writing" || section.id === "translation";
  }

  function questionScore(section, question, value) {
    const answer = String(value == null ? "" : value).trim();
    if (!answer) return 0;
    if (isSubjective(section)) return Math.round(question.points * 60) / 100;
    return answer === question.answer ? question.points : 0;
  }

  function scorePaper(paper, answers = {}) {
    const scores = {};
    let totalHundredths = 0;
    let correct = 0;
    let objectiveCount = 0;
    for (const section of paper.sections) {
      let sectionHundredths = 0;
      for (const question of section.questions) {
        const answer = answers[question.id];
        sectionHundredths += Math.round(questionScore(section, question, answer) * 100);
        if (!isSubjective(section)) {
          objectiveCount += 1;
          if (answer === question.answer) correct += 1;
        }
      }
      scores[section.id] = sectionHundredths / 100;
      totalHundredths += sectionHundredths;
    }
    return { total: totalHundredths / 100, scores, correct, objectiveCount };
  }

  function maximum(section) {
    return section.questions.reduce((sum, question) => sum + Math.round(question.points * 100), 0) / 100;
  }

  function node(tag, style, value) {
    const element = document.createElement(tag);
    if (style) element.className = style;
    if (value != null) element.textContent = value;
    return element;
  }

  function link(label, href, style) {
    const anchor = node("a", style, label);
    anchor.href = href;
    return anchor;
  }

  function recordUrl(filename, id) {
    return filename + ".html?id=" + encodeURIComponent(id);
  }

  function breadcrumb(current) {
    const nav = node("nav", "report-crumb");
    nav.setAttribute("aria-label", "当前位置");
    nav.append(link("首页", "index.html"), node("span", "", "/"));
    if (current !== "练习记录") nav.append(link("练习记录", "result.html"), node("span", "", "/"));
    nav.append(node("span", "", current));
    return nav;
  }

  function emptyState(main, title, message, label, href) {
    main.append(node("h1", "", title));
    const box = node("section", "report-box report-empty");
    box.append(node("p", "", message), link(label, href, "btn btn-primary"));
    main.append(box);
  }

  /* 详情和成绩均先从当前用户的记录集合中查找。 */
  function loadReport(main, current, draw) {
    function refresh() {
      main.replaceChildren();
      const user = CET.requireUser();
      if (!user) return;
      const records = CET.records(user.id);
      const id = new URLSearchParams(location.search).get("id");
      const record = records.find(item => item.id === id);
      const title = id === null && current === "练习成绩" ? "练习记录" : current;
      main.append(breadcrumb(title));
      if ((id !== null || current === "答题详情") && (!record || !CET.paper(record.paperId))) {
        emptyState(main, title, "当前账户没有这条练习记录。", "查看我的练习记录", "result.html");
        return;
      }
      draw(main, record, records);
    }
    refresh();
    window.addEventListener("storage", event => {
      // 登录状态与历史缓存由 main.js 统一检查。其他标签页交卷时更新历史。
      if (event.key && event.key.startsWith("cetPractice.v1.record.")) refresh();
    });
  }

  function history(main, records) {
    if (!records.length) {
      emptyState(main, "练习记录", "你还没有完成练习。提交试卷后，可以在这里查看成绩和逐题解析。", "选择试卷", "papers.html");
      return;
    }
    const heading = node("div", "report-heading");
    heading.append(node("h1", "", "练习记录"), node("span", "report-muted", "已完成 " + records.length + " 次练习"));
    main.append(heading);
    const wrapper = node("div", "report-box report-table-wrap");
    const table = node("table", "report-table history-table");
    table.setAttribute("aria-label", "我的练习记录");
    const head = table.createTHead().insertRow();
    for (const label of ["试卷名称", "完成时间", "练习总分", "成绩报告"]) head.append(node("th", "", label));
    const body = table.createTBody();
    for (const record of records) {
      const paper = CET.paper(record.paperId);
      const row = body.insertRow();
      row.append(node("th", "", paper ? paper.name : "已归档试卷"), node("td", "", CET.formatDate(record.finishedAt)),
        node("td", "report-number", record.total));
      row.insertCell().append(link("查看成绩", recordUrl("result", record.id), "report-text-link"));
    }
    wrapper.append(table);
    main.append(wrapper);
  }

  function breakdown(paper, record) {
    const box = node("section", "report-box");
    box.append(node("h2", "report-box-title", "各部分得分"));
    const wrap = node("div", "report-table-wrap");
    const table = node("table", "report-table");
    const head = table.createTHead().insertRow();
    for (const label of ["考试部分", "评分方式", "满分", "本次得分"]) head.append(node("th", "", label));
    const body = table.createTBody();
    for (const section of paper.sections) {
      const row = body.insertRow();
      row.append(node("th", "", section.name), node("td", "", isSubjective(section) ? "预设模拟评分" : "按答案自动评分"),
        node("td", "", maximum(section)), node("td", "report-number", record.scores[section.id]));
    }
    wrap.append(table);
    box.append(wrap);
    return box;
  }

  function displayResult(main, record) {
    const paper = CET.paper(record.paperId);
    main.append(node("h1", "", "练习成绩"), node("p", "report-subtitle", paper.name + " · 示例试卷"));
    const hero = node("div", "report-summary");
    const score = node("section", "report-score");
    const maximumScore = Math.round(paper.sections.reduce((sum, section) => sum + maximum(section), 0) * 100) / 100;
    const number = node("div", "report-total");
    number.append(node("strong", "", record.total), node("span", "", "/ " + maximumScore + " 分"));
    score.append(node("h2", "", "练习总分"), number);
    const stats = node("section", "report-box report-stats");
    const accuracy = record.objectiveCount ? Math.round(record.correct / record.objectiveCount * 1000) / 10 : 0;
    const accuracyNumber = node("p", "report-percent");
    accuracyNumber.append(node("strong", "", accuracy + "%"), node("span", "", "答对 " + record.correct + " / " + record.objectiveCount + " 题"));
    stats.append(node("h2", "", "客观题正确率"), accuracyNumber, node("p", "report-date", "完成时间　" + CET.formatDate(record.finishedAt)));
    hero.append(score, stats);
    main.append(hero, breakdown(paper, record),
      node("p", "report-note", "课程演示评分：客观题按标准答案与题目分值计分。写作和翻译填写后各获该题满分的 60%，留空为 0 分。总分用于本次练习参考。"));
    const actions = node("div", "report-actions");
    actions.append(link("查看答题详情", recordUrl("details", record.id), "btn btn-primary"), link("返回首页", "index.html", "btn btn-secondary"));
    main.append(actions);
  }

  window.scorePaper = scorePaper;
  window.CETReport = { node, link, recordUrl, loadReport, isSubjective, questionScore, maximum };
  const main = document.getElementById("report-content");
  if (main) loadReport(main, "练习成绩", (container, record, records) => {
    if (record) displayResult(container, record);
    else history(container, records);
  });
})();
