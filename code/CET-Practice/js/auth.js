(() => {
  "use strict";
  const registering = document.body.dataset.page === "register";
  const form = document.getElementById("auth-form");
  const status = document.getElementById("form-status");
  const fields = form.elements;
  const query = new URLSearchParams(location.search);
  function message(text, style = "", field) {
    status.hidden = false;
    status.className = style;
    status.textContent = text;
    if (field) field.focus();
  }
  if (query.get("registered") === "1") message("注册成功，请使用新账号登录。","good");
  else if (query.get("reason") === "required") message("请先登录，再开始考试或查看成绩。","notice");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const username = fields.username.value.trim();
    const password = fields.password.value;
    if (!username) return message("请输入用户名。","",fields.username);
    if (!password.trim()) return message("请输入密码。","",fields.password);
    const users = CET.read("users", []);
    const existing = users.find(account => account.username === username);
    try {
      if (registering) {
        if (password !== fields.confirmation.value) return message("两次输入的密码不一致。","",fields.confirmation);
        if (existing) return message("该用户名已注册，请更换用户名。","",fields.username);
        // 只存放虚构的演示账号。此处正好展示 LocalStorage 的对象序列化。
        users.push({id:CET.uid(),username,password,registeredAt:Date.now()});
        CET.write("users",users);
        location.replace("login.html?registered=1");
      } else {
        if (!existing) return message("该用户尚未注册，请先注册账号。","",fields.username);
        if (existing.password !== password) return message("密码不正确，请重新输入。","",fields.password);
        CET.write("session",{id:existing.id,username:existing.username,loggedIn:true});
        location.replace("index.html");
      }
    } catch (error) { message(error.message); }
  });
})();
