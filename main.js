const input = document.querySelector("#search");
const list = document.querySelector("#autocomplete");
const reposList = document.querySelector("#repos");

function getRepos(query) {
  return fetch(
    `https://api.github.com/search/repositories?q=${query}&per_page=5`
  ).then((response) => {
    if (!response.ok) {
      throw new Error("Ошибка");
    }
    return response.json();
  });
}

function suggestAutocomplete(event) {
  const inputValue = event.target.value.trim();

  list.replaceChildren();

  if (!inputValue) {
    return;
  }

  getRepos(inputValue)
    .then((data) => {
      data.items.forEach((repo) => {
        const li = document.createElement("li");
        li.classList.add("autocomplete-item");
        li.textContent = repo.name;
        list.append(li);
        li.addEventListener("click", () => {
          addRepo(repo);
          list.replaceChildren();
          input.value = "";
        });
      });
    })
    .catch((err) => {
      const li = document.createElement("li");
      li.textContent = "Ошибка";
      li.classList.add("error");
      list.append(li);
    });
}

const debounce = (fn, debounceTime) => {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, debounceTime);
  };
};

function addRepo(repo) {
  if (reposList.children.length >= 3) {
    reposList.firstElementChild.remove();
  }

  reposList.insertAdjacentHTML(
    "beforeend",
    `<div class="repo">
            <ul class="info-list">
                <li>Name: ${repo.name}</li>
                <li>Owner: ${repo.owner.login}</li>
                <li>Stars: ${repo.stargazers_count}</li>
            </ul>
            <div class="btn-container">
                <button class="delete-btn">x</button>
            </div>
        </div>`
  );
}

reposList.addEventListener("click", (event) => {
  if (event.target.classList.contains("delete-btn")) {
    event.target.closest(".repo").remove();
  }
});

const debouncedAutocomplete = debounce(suggestAutocomplete, 500);

input.addEventListener("input", debouncedAutocomplete);
