const storageKey = "my-friends-v1";
const peopleList = document.querySelector("#people-list");
const friendForm = document.querySelector("#friend-form");
const nameInput = document.querySelector("#friend-name");
const photoInput = document.querySelector("#friend-photo");
const formMessage = document.querySelector("#form-message");

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.dataset.error = String(isError);
}

function isFriendList(value) {
  return (
    Array.isArray(value) &&
    value.every(
      (friend) =>
        friend &&
        typeof friend.id === "string" &&
        typeof friend.name === "string" &&
        (friend.photo === "" ||
          (typeof friend.photo === "string" &&
            friend.photo.startsWith("data:image/jpeg;base64,"))),
    )
  );
}

function loadFriends() {
  const savedFriends = localStorage.getItem(storageKey);
  if (savedFriends === null) return [];

  const parsedFriends = JSON.parse(savedFriends);
  if (!isFriendList(parsedFriends)) {
    throw new Error("Saved friend list has an unexpected format.");
  }

  return parsedFriends;
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function createFriendCard(friend) {
  const card = document.createElement("article");
  card.className = "friend-card";

  if (friend.photo) {
    const photo = document.createElement("img");
    photo.className = "friend-photo";
    photo.src = friend.photo;
    photo.alt = "";
    photo.loading = "lazy";
    card.append(photo);
  } else {
    const initials = document.createElement("span");
    initials.className = "friend-initials";
    initials.setAttribute("aria-hidden", "true");
    initials.textContent = getInitials(friend.name);
    card.append(initials);
  }

  const name = document.createElement("h2");
  name.className = "friend-name";
  name.textContent = friend.name;
  card.append(name);
  return card;
}

function renderFriends(friends) {
  peopleList.replaceChildren();

  if (friends.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "No friends added yet.";
    peopleList.append(emptyState);
    return;
  }

  friends.forEach((friend) => peopleList.append(createFriendCard(friend)));
}

function saveFriends(friends) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(friends));
    return true;
  } catch {
    showMessage(
      "Couldn't save this friend. Browser storage may be full or unavailable.",
      true,
    );
    return false;
  }
}

function readPhoto(file) {
  if (!file) return Promise.resolve("");
  if (!file.type.startsWith("image/")) {
    return Promise.reject(new Error("Choose an image file."));
  }
  if (file.size > 10 * 1024 * 1024) {
    return Promise.reject(new Error("Choose an image smaller than 10 MB."));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that image."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Couldn't open that image."));
      image.onload = () => {
        const maxSize = 320;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Couldn't prepare that image."));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

let friends = [];
let storageReady = true;

try {
  friends = loadFriends();
} catch {
  storageReady = false;
  showMessage(
    "Couldn't load saved friends. Check browser storage and reload the page.",
    true,
  );
  friendForm.querySelector("button").disabled = true;
}

renderFriends(friends);

friendForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!storageReady) return;

  const name = nameInput.value.trim();
  if (!name) {
    showMessage("Enter a name first.", true);
    nameInput.focus();
    return;
  }

  try {
    const photo = await readPhoto(photoInput.files[0]);
    const nextFriends = [...friends, { id: crypto.randomUUID(), name, photo }];
    if (!saveFriends(nextFriends)) return;

    friends = nextFriends;
    renderFriends(friends);
    friendForm.reset();
    showMessage(`Added ${name}.`);
  } catch (error) {
    showMessage(error.message || "Couldn't add this friend.", true);
  }
});
