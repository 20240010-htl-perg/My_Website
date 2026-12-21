// Edit these profiles to make this page yours. Use a photo path such as "images/name.jpg"
// for avatar, or leave it empty to show the person's initials.
const profiles = [
  {
    name: "Your name",
    label: "The one making this page",
    bio: "A curious soul collecting little moments, good stories, and favorite people.",
    interests: ["Slow mornings", "Good playlists", "Getting outside"],
    avatar: "",
    color: "lavender",
  },
  {
    name: "Friend one",
    label: "Friend since [year]",
    bio: "The friend who can turn a quick catch-up into an all-day adventure.",
    interests: ["Coffee dates", "Photography", "Weekend trips"],
    avatar: "",
    color: "peach",
  },
  {
    name: "Friend two",
    label: "Friend since [year]",
    bio: "Always bringing a fresh idea, a warm laugh, and snacks for the road.",
    interests: ["Cooking", "Live music", "Long walks"],
    avatar: "",
    color: "sage",
  },
  {
    name: "Friend three",
    label: "Friend since [year]",
    bio: "A thoughtful listener with a talent for finding the fun in any plan.",
    interests: ["Books", "Art", "Trying new things"],
    avatar: "",
    color: "butter",
  },
];

const peopleGrid = document.querySelector("#people-grid");

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function createAvatar(profile) {
  if (profile.avatar) {
    const image = document.createElement("img");
    image.className = "profile-avatar-image";
    image.src = profile.avatar;
    image.alt = `${profile.name}'s profile`;
    return image;
  }

  const initials = document.createElement("span");
  initials.className = "avatar-initials";
  initials.setAttribute("aria-label", `${profile.name}'s initials`);
  initials.textContent = getInitials(profile.name);
  return initials;
}

function createProfileCard(profile, index) {
  const card = document.createElement("article");
  card.className = "profile-card";
  card.style.setProperty("--card-delay", `${index * 90}ms`);

  const portrait = document.createElement("div");
  portrait.className = `profile-portrait portrait-${profile.color}`;
  portrait.append(createAvatar(profile));

  const number = document.createElement("span");
  number.className = "card-number";
  number.setAttribute("aria-hidden", "true");
  number.textContent = String(index + 1).padStart(2, "0");
  portrait.append(number);

  const details = document.createElement("div");
  details.className = "profile-details";

  const label = document.createElement("p");
  label.className = "profile-label";
  label.textContent = profile.label;

  const name = document.createElement("h3");
  name.textContent = profile.name;

  const bio = document.createElement("p");
  bio.className = "profile-bio";
  bio.textContent = profile.bio;

  const interests = document.createElement("ul");
  interests.className = "interest-list";
  interests.setAttribute("aria-label", `Interests: ${profile.interests.join(", ")}`);
  profile.interests.forEach((interest) => {
    const item = document.createElement("li");
    item.textContent = interest;
    interests.append(item);
  });

  details.append(label, name, bio, interests);
  card.append(portrait, details);
  return card;
}

profiles.forEach((profile, index) => {
  peopleGrid.append(createProfileCard(profile, index));
});
