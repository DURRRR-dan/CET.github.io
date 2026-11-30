(function () {
  "use strict";
  const { node, link, recordUrl, loadReport, isSubjective, questionScore, maximum } = CETReport;
  const main = document.getElementById("detail-content");

  function note(label, value) {
    const block = node("div", "review-note");
    block.append(node("h4", "", label), node("p", "review-text", value));
    return block;
  }

  function material(label, text) {
    const fold = node("details", "review-material");
    fold.append(node("summary", "", label), node("p", "review-text", text));
    return fold;
  }

  function choiceList(question, answer) {
    const list = node("ol", "review-options");
    question.options.forEach((text, index) => {
      const letter = String.fromCharCode(65 + index);
      const item = node("li");
      item.append(node("b", "review-letter", letter), node("span", "", text));
      if (letter === question.answer) item.className = "review-correct";
      else if (letter === answer) item.className = "review-incorrect";
      list.append(item);
    });
    return list;
  }

  function renderQuestion(section, question, value) {
    const answer = String(value == null ? "" : value).trim();
    const subjective = isSubjective(section);
    const correct = answer === question.answer;
    const status = !answer ? "未作答" : subjective ? "模拟评分" : correct ? "回答正确" : "回答错误";
    const card = node("article", "report-box review-card");
    const top = node("div", "review-card-head");
    const questionLabel = subjective ? section.name : "第 " + question.id.slice(1) + " 题 · " + question.kind;
    top.append(node("h3", "", questionLabel), node("span", "review-status" +
      (subjective || !answer ? "" : correct ? " is-correct" : " is-incorrect"), status));
    const points = questionScore(section, question, answer);
    top.append(node("span", "review-points", points + " / " + question.points + " 分"));
    card.append(top, node("p", "review-prompt review-text", question.prompt));
    if (question.passage) card.append(material("查看题目材料", question.passage));
    if (question.transcript) card.append(material("查看示例听力原文", question.transcript));
    if (subjective) {
      card.append(note("我的作答", answer || "未作答"));
      if (question.reference) card.append(note("参考答案", question.reference));
    } else {
      card.append(choiceList(question, answer));
      const pair = node("p", "review-answer-pair");
      pair.append(node("span", "", "我的答案　" + (answer || "未作答")), node("span", "", "正确答案　" + question.answer));
      card.append(pair);
    }
    card.append(note("题目解析", question.explanation));
    return card;
  }

  loadReport(main, "答题详情", (container, record) => {
    const paper = CET.paper(record.paperId);
    const head = node("div", "report-heading");
    head.append(node("h1", "", "答题详情"), link("返回成绩页面", recordUrl("result", record.id), "btn btn-secondary"));
    container.append(head, node("p", "report-subtitle", paper.name + " · 示例试卷"));
    const sections = node("nav", "review-sections");
    sections.setAttribute("aria-label", "选择考试部分");
    const questions = node("section", "review-questions");
    questions.id = "section-questions";
    const sectionButtons = [];
    function showSection(index) {
      const section = paper.sections[index];
      const title = node("div", "review-section-heading");
      title.append(node("h2", "", section.name), node("span", "report-muted", "共 " + section.questions.length + " 题"));
      questions.replaceChildren(title);
      sectionButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
      section.questions.forEach(q => questions.append(renderQuestion(section, q, record.answers[q.id])));
    }
    paper.sections.forEach((section, i) => {
      const button = node("button", "review-section-button");
      button.type = "button";
      button.setAttribute("aria-controls", questions.id);
      button.append(node("strong", "", section.name), node("span", "", record.scores[section.id] + " / " + maximum(section) + " 分"));
      button.addEventListener("click", () => showSection(i));
      sectionButtons.push(button);
      sections.append(button);
    });
    container.append(sections, questions);
    showSection(0);
  });
})();
