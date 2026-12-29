
// CL FOUNDER - Database Management

// Save or update a member's profile
async function saveUserProfile() {
  const user = auth.currentUser;

  if (!user) {
    alert("Please log in first.");
    return;
  }

  const bio = document.getElementById("profileBio")?.value.trim() || "";

  try {
    await db.collection("users").doc(user.uid).set({
      name: user.displayName || "",
      email: user.email || "",
      phone: user.phoneNumber || "",
      bio: bio,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    alert("Your profile has been saved.");
  } catch (error) {
    console.error("Profile error:", error);
    alert("Could not save your profile: " + error.message);
  }
}

// Load a member's profile
async function loadUserProfile() {
  const user = auth.currentUser;

  if (!user) return;

  try {
    const doc = await db.collection("users").doc(user.uid).get();

    if (doc.exists) {
      const profile = doc.data();

      const bioField = document.getElementById("profileBio");

      if (bioField) {
        bioField.value = profile.bio || "";
      }
    }
  } catch (error) {
    console.error("Profile loading error:", error);
  }
}

// Publish a new post
async function publishPost() {
  const user = auth.currentUser;
  const content = document.getElementById("postContent")?.value.trim();

  if (!user) {
    alert("Please log in first.");
    return;
  }

  if (!content) {
    alert("Write something before publishing.");
    return;
  }

  try {
    await db.collection("posts").add({
      authorId: user.uid,
      authorName: user.displayName || "CL FOUNDER Member",
      content: content,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    document.getElementById("postContent").value = "";

    alert("Your post has been published.");
    loadPosts();
  } catch (error) {
    console.error("Post error:", error);
    alert("Could not publish your post: " + error.message);
  }
}

// Display recent posts
async function loadPosts() {
  const container = document.getElementById("postsList");

  if (!container) return;

  container.textContent = "Loading posts...";

  try {
    const snapshot = await db.collection("posts")
      .orderBy("createdAt", "desc")
      .limit(30)
      .get();

    container.innerHTML = "";

    if (snapshot.empty) {
      container.textContent = "No posts yet. Be the first to share something!";
      return;
    }

    snapshot.forEach((doc) => {
      const post = doc.data();

      const card = document.createElement("article");
      card.className = "post-card";

      const author = document.createElement("strong");
      author.textContent = post.authorName || "Member";

      const message = document.createElement("p");
      message.textContent = post.content || "";

      card.append(author, message);
      container.appendChild(card);
    });
  } catch (error) {
    console.error("Post loading error:", error);
    container.textContent = "Could not load posts.";
  }
}

// Load profile and posts when a member signs in
auth.onAuthStateChanged((user) => {
  if (user) {
    loadUserProfile();
    loadPosts();
  }
});

// Connect page buttons
document.getElementById("saveProfileButton")
  ?.addEventListener("click", saveUserProfile);

document.getElementById("publishPostButton")
  ?.addEventListener("click", publishPost);
