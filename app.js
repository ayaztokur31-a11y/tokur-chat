
import {
  Client,
  Account,
  Databases,
  ID,
  Query
} from "https://cdn.jsdelivr.net/npm/appwrite@17.0.0/+esm";

// APPWRITE AYARLARI
const client = new Client()
  .setEndpoint("https://cloud.appwrite.io/v1")
  .setProject("APPWRITE_PROJECT_ID");

const account = new Account(client);
const databases = new Databases(client);

const DATABASE_ID = "APPWRITE_DATABASE_ID";
const COLLECTION_ID = "APPWRITE_COLLECTION_ID";

let currentUser = null;

const login = document.getElementById("login");
const chat = document.getElementById("chat");
const status = document.getElementById("status");

// KAYIT OL
document.getElementById("registerBtn").onclick = async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const username = document.getElementById("username").value.trim();

  if (!email || !username || password.length < 8) {
    status.textContent = "Bilgileri kontrol et. Şifre en az 8 karakter olmalı.";
    return;
  }

  try {
    await account.create(ID.unique(), email, password, username);
    await account.createEmailPasswordSession(email, password);
    await openChat();
  } catch (error) {
    status.textContent = error.message;
  }
};

// GİRİŞ YAP
document.getElementById("loginBtn").onclick = async () => {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    await account.createEmailPasswordSession(email, password);
    await openChat();
  } catch (error) {
    status.textContent = error.message;
  }
};

// SOHBETİ AÇ
async function openChat() {
  currentUser = await account.get();

  login.hidden = true;
  chat.hidden = false;

  loadMessages();
}

// MESAJLARI GETİR
async function loadMessages() {
  try {
    const result = await databases.listDocuments(
      DATABASE_ID,
      COLLECTION_ID,
      [
        Query.orderAsc("$createdAt"),
        Query.limit(100)
      ]
    );

    const box = document.getElementById("messages");
    box.replaceChildren();

    result.documents.forEach(doc => {
      const p = document.createElement("p");
      p.textContent = doc.username + ": " + doc.text;
      box.appendChild(p);
    });

    box.scrollTop = box.scrollHeight;
  } catch (error) {
    status.textContent = error.message;
  }
}

// MESAJ GÖNDER
document.getElementById("sendForm").onsubmit = async (event) => {
  event.preventDefault();

  const input = document.getElementById("message");
  const text = input.value.trim();

  if (!text || !currentUser) return;

  try {
    await databases.createDocument(
      DATABASE_ID,
      COLLECTION_ID,
      ID.unique(),
      {
        text: text,
        username: currentUser.name
      }
    );

    input.value = "";
    await loadMessages();
  } catch (error) {
    status.textContent = error.message;
  }
};

// ÇIKIŞ YAP
document.getElementById("logoutBtn").onclick = async () => {
  try {
    await account.deleteSession("current");
  } finally {
    currentUser = null;
    chat.hidden = true;
    login.hidden = false;
  }
};

// OTURUM KONTROLÜ
async function checkSession() {
  try {
    currentUser = await account.get();
    login.hidden = true;
    chat.hidden = false;
    loadMessages();
  } catch {
    login.hidden = false;
    chat.hidden = true;
  }
}

setInterval(() => {
  if (currentUser) loadMessages();
}, 5000);

checkSession();
