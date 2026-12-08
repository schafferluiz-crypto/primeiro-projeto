const initialPosts = [
  {id:1,category:"Programação",title:"Por que aprender a programar em 2026?",excerpt:"A programação desenvolve o raciocínio lógico e abre portas em um mercado cada vez mais conectado. O primeiro passo é começar, praticar e construir projetos.",likes:12,dislikes:1,date:"08 dez 2026"},
  {id:2,category:"Inteligência Artificial",title:"Inteligência artificial: ferramenta ou parceira?",excerpt:"A IA está transformando a forma como estudamos, trabalhamos e criamos. Entender seus recursos é uma habilidade importante para o presente e o futuro.",likes:18,dislikes:2,date:"06 dez 2026"},
  {id:3,category:"Inovação",title:"A tecnologia que aproxima pessoas",excerpt:"Da comunicação instantânea à educação online, a tecnologia pode conectar pessoas e compartilhar conhecimento quando é usada com propósito.",likes:9,dislikes:0,date:"03 dez 2026"}
];

const STORAGE_KEY = "techblog-posts-v1";
const VOTES_KEY = "techblog-votes-v1";
let posts = loadPosts();
let votes = JSON.parse(localStorage.getItem(VOTES_KEY) || "{}");

function loadPosts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialPosts;
  } catch {
    return initialPosts;
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function renderPosts(filter = "") {
  const list = document.querySelector("#post-list");
  const term = filter.trim().toLocaleLowerCase("pt-BR");
  const filtered = posts.filter(post =>
    `${post.title} ${post.category} ${post.excerpt}`.toLocaleLowerCase("pt-BR").includes(term)
  );

  list.innerHTML = "";
  filtered.forEach((post, index) => {
    const card = document.createElement("article");
    card.className = "post-card";

    const top = document.createElement("div");
    top.className = "post-top";
    const category = document.createElement("span");
    category.className = "category";
    category.textContent = post.category;
    const number = document.createElement("span");
    number.className = "post-number";
    number.textContent = `#${String(posts.indexOf(post) + 1).padStart(2, "0")}`;
    top.append(category, number);

    const title = document.createElement("h3");
    title.textContent = post.title;
    const excerpt = document.createElement("p");
    excerpt.textContent = post.excerpt;

    const actions = document.createElement("div");
    actions.className = "post-actions";
    actions.append(
      createReaction(post, "like", "♡", post.likes),
      createReaction(post, "dislike", "♧", post.dislikes)
    );
    const date = document.createElement("span");
    date.className = "post-date";
    date.textContent = post.date || "Agora";
    actions.append(date);
    card.append(top, title, excerpt, actions);
    list.append(card);
  });

  document.querySelector("#post-count").textContent =
    `${String(posts.length).padStart(2, "0")} ARTIGOS`;
  document.querySelector("#empty-state").hidden = filtered.length !== 0;
}

function createReaction(post, type, symbol, count) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `reaction ${type === "dislike" ? "dislike" : ""} ${votes[post.id] === type ? "active" : ""}`;
  button.setAttribute("aria-label", type === "like" ? "Curtir publicação" : "Não curtir publicação");
  button.innerHTML = `<span aria-hidden="true">${symbol}</span> ${count}`;
  button.addEventListener("click", () => toggleVote(post.id, type));
  return button;
}

function toggleVote(postId, type) {
  const post = posts.find(item => item.id === postId);
  if (!post) return;

  const previousVote = votes[postId];
  if (previousVote === type) {
    post[type === "like" ? "likes" : "dislikes"]--;
    delete votes[postId];
  } else {
    if (previousVote) post[previousVote === "like" ? "likes" : "dislikes"]--;
    post[type === "like" ? "likes" : "dislikes"]++;
    votes[postId] = type;
  }
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  savePosts();
  renderPosts(document.querySelector("#search").value);
}

document.querySelector("#post-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const title = form.elements.title.value.trim();
  const category = form.elements.category.value;
  const excerpt = form.elements.excerpt.value.trim();

  if (!title || !excerpt) return;

  posts.unshift({
    id: Date.now(),
    category,
    title,
    excerpt,
    likes: 0,
    dislikes: 0,
    date: new Date().toLocaleDateString("pt-BR", {day:"2-digit", month:"short", year:"numeric"})
  });
  savePosts();
  renderPosts(document.querySelector("#search").value);
  form.reset();
  document.querySelector("#form-message").textContent = "Publicação adicionada com sucesso!";
  document.querySelector("#artigos").scrollIntoView({behavior:"smooth"});
});

document.querySelector("#search").addEventListener("input", event => renderPosts(event.target.value));
document.querySelector("#year").textContent = new Date().getFullYear();
renderPosts();
