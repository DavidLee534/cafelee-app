const params = new URLSearchParams(location.search);
const redirect = params.get("redirect");

/* 회원가입 링크에도 redirect 파라미터를 이어서 전달 */
const signupLink = document.querySelector('.auth-switch a[href="signup.html"]');
if (signupLink && redirect) {
  signupLink.href = `signup.html?redirect=${encodeURIComponent(redirect)}`;
}

/* 이미 로그인된 상태면 목적지로 바로 이동 */
if (isLoggedIn()) {
  window.location.href = redirect ? decodeURIComponent(redirect) : "../my/index.html";
}

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();

  const email = document.getElementById("f-email").value.trim();
  const password = document.getElementById("f-password").value;
  const errorEl = document.getElementById("auth-error");

  const result = login(email, password);
  if (!result.ok) {
    errorEl.textContent = result.error;
    return;
  }

  window.location.href = redirect ? decodeURIComponent(redirect) : "../my/index.html";
});
