const USERS_KEY = "khalilstore-users";
const SESSION_KEY = "khalilstore-session";

// Demo only: real stores never keep passwords in the browser
function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

export function findUser(email) {
  return getUsers().find((user) => user.email === email.trim().toLowerCase());
}

export function register(name, email, password) {
  const user = { name: name.trim(), email: email.trim().toLowerCase(), password };
  localStorage.setItem(USERS_KEY, JSON.stringify([...getUsers(), user]));
  localStorage.setItem(SESSION_KEY, user.email);
}

export function login(email, password) {
  const user = findUser(email);
  if (!user || user.password !== password) return false;

  localStorage.setItem(SESSION_KEY, user.email);
  return true;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser() {
  return findUser(localStorage.getItem(SESSION_KEY) || "");
}
