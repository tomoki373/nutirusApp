type FoodResponse = {
  id: string;
  name: string;
  category: string | null;
  nutrients: Array<{
    id: string;
    name: string;
    unit: string;
    amount: number;
  }>;
};

const API_BASE = "http://localhost:3000";

const nameInput = document.querySelector<HTMLInputElement>("#name");
const nutrientInput = document.querySelector<HTMLInputElement>("#nutrient");
const minInput = document.querySelector<HTMLInputElement>("#min");
const statusEl = document.querySelector<HTMLDivElement>("#status");
const resultsEl = document.querySelector<HTMLUListElement>("#results");
const detailEl = document.querySelector<HTMLDivElement>("#detail");

const byNameBtn = document.querySelector<HTMLButtonElement>("#searchByName");
const byNutrientBtn = document.querySelector<HTMLButtonElement>("#searchByNutrient");
const clearBtn = document.querySelector<HTMLButtonElement>("#clear");

const setStatus = (message: string) => {
  if (statusEl) {
    statusEl.textContent = message;
  }
};

const renderResults = (foods: FoodResponse[]) => {
  if (!resultsEl || !detailEl) return;

  resultsEl.innerHTML = "";
  detailEl.textContent = "Select a food to see details.";

  if (foods.length === 0) {
    resultsEl.innerHTML = "<li>No results.</li>";
    return;
  }

  foods.forEach((food) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <strong>${food.name}</strong>
      <div class="meta">Category: ${food.category ?? "N/A"}</div>
    `;
    item.addEventListener("click", () => renderDetail(food));
    resultsEl.appendChild(item);
  });
};

const renderDetail = (food: FoodResponse) => {
  if (!detailEl) return;

  detailEl.innerHTML = `
    <div class="detail-header">
      <h3>${food.name}</h3>
      <p>Category: ${food.category ?? "N/A"}</p>
    </div>
    <div class="nutrients">
      ${food.nutrients
        .map(
          (nutrient) => `
            <div class="nutrient">
              <span>${nutrient.name}</span>
              <span>${nutrient.amount} ${nutrient.unit}</span>
            </div>
          `
        )
        .join("")}
    </div>
  `;
};

const fetchFoods = async (query: string) => {
  setStatus("Loading...");
  try {
    const res = await fetch(`${API_BASE}/foods?${query}`);
    if (!res.ok) {
      throw new Error(`Request failed: ${res.status}`);
    }
    const data = (await res.json()) as FoodResponse[];
    renderResults(data);
    setStatus(`Loaded ${data.length} foods.`);
  } catch (error) {
    setStatus("Failed to load foods. Check API status.");
    if (resultsEl) {
      resultsEl.innerHTML = "<li>Failed to load foods.</li>";
    }
    if (detailEl) {
      detailEl.textContent = "Select a food to see details.";
    }
    console.error(error);
  }
};

byNameBtn?.addEventListener("click", () => {
  const name = nameInput?.value.trim();
  if (!name) {
    setStatus("Name is required.");
    return;
  }
  fetchFoods(`name=${encodeURIComponent(name)}`);
});

byNutrientBtn?.addEventListener("click", () => {
  const nutrient = nutrientInput?.value.trim();
  const min = minInput?.value.trim();
  if (!nutrient || !min) {
    setStatus("Nutrient and min are required.");
    return;
  }
  fetchFoods(`nutrient=${encodeURIComponent(nutrient)}&min=${encodeURIComponent(min)}`);
});

clearBtn?.addEventListener("click", () => {
  if (nameInput) nameInput.value = "";
  if (nutrientInput) nutrientInput.value = "";
  if (minInput) minInput.value = "";
  if (resultsEl) resultsEl.innerHTML = "";
  if (detailEl) detailEl.textContent = "Select a food to see details.";
  setStatus("Cleared.");
});
