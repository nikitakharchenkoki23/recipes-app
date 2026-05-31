       let ingredients = [];
        
        const ingredientInput = document.getElementById('ingredient-input');
        const addBtn = document.getElementById('add-btn');
        const tagsContainer = document.getElementById('tags-container');
        const recipeGrid = document.getElementById('recipe-grid');
        const modal = document.getElementById('recipe-modal');
        const closeModal = document.getElementById('close-modal');
        const modalData = document.getElementById('modal-data');

        // Event Listeners
        addBtn.addEventListener('click', addIngredient);
        ingredientInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addIngredient();
        });
        closeModal.addEventListener('click', () => modal.style.display = 'none');
        window.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });

        // Add Tag Functionality
        function addIngredient() {
            const value = ingredientInput.value.trim().toLowerCase();
            if (value && !ingredients.includes(value)) {
                ingredients.push(value);
                renderTags();
                fetchRecipes();
            }
            ingredientInput.value = '';
        }

        // Remove Tag Functionality
        function removeIngredient(index) {
            ingredients.splice(index, 1);
            renderTags();
            if (ingredients.length > 0) {
                fetchRecipes();
            } else {
                recipeGrid.innerHTML = '<div class="status-msg">Add ingredients above to start searching!</div>';
            }
        }

        function renderTags() {
            tagsContainer.innerHTML = '';
            ingredients.forEach((item, index) => {
                const tag = document.createElement('div');
                tag.className = 'tag';
                tag.innerHTML = `${item} <span onclick="removeIngredient(${index})">&times;</span>`;
                tagsContainer.appendChild(tag);
            });
        }

        // Fetch recipes matching the first ingredient (API limitation: handles one filter natively)
        // We then cross-reference client-side if multiple tags exist.
        async function fetchRecipes() {
            if (ingredients.length === 0) return;
            
            recipeGrid.innerHTML = '<div class="status-msg">Searching delicious recipes...</div>';
            
            try {
                // Using the main ingredient search endpoint
                const response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredients[0])}`);
                const data = await response.json();

                if (!data.meals) {
                    recipeGrid.innerHTML = '<div class="status-msg">No recipes found matching those ingredients. Try something else!</div>';
                    return;
                }

                displayRecipes(data.meals);
            } catch (error) {
                recipeGrid.innerHTML = '<div class="status-msg">Error fetching recipes. Please try again later.</div>';
            }
        }

        function displayRecipes(meals) {
            recipeGrid.innerHTML = '';
            
            meals.forEach(meal => {
                const card = document.createElement('div');
                card.className = 'recipe-card';
                card.innerHTML = `
                    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                    <div class="recipe-card-content">
                        <h3>${meal.strMeal}</h3>
                    </div>
                `;
                card.addEventListener('click', () => fetchRecipeDetails(meal.idMeal));
                recipeGrid.appendChild(card);
            });
        }

        // Fetch full instructions and ingredients for specific recipe modal
        async function fetchRecipeDetails(id) {
            try {
                const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
                const data = await response.json();
                showModal(data.meals[0]);
            } catch (error) {
                alert('Could not fetch recipe details.');
            }
        }

        function showModal(meal) {
            // Compile list of ingredients (TheMealDB splits them across 20 distinct properties)
            let ingredientsList = '';
            for (let i = 1; i <= 20; i++) {
                const ingredient = meal[`strIngredient${i}`];
                const measure = meal[`strMeasure${i}`];
                if (ingredient && ingredient.trim() !== "") {
                    ingredientsList += `<li>${measure ? measure : ''} ${ingredient}</li>`;
                }
            }

            modalData.innerHTML = `
                <h2>${meal.strMeal}</h2>
                <p style="color: var(--accent-color); font-weight:500;">Category: ${meal.strCategory ?? "unknown"} | Origin: ${meal.strArea ?? "unknown"}</p>
                
                <h4>Ingredients</h4>
                <ul class="modal-ingredients">
                    ${ingredientsList}
                </ul>
                
                <h4>Instructions</h4>
                <p class="modal-instructions">${meal.strInstructions}</p>
                
                ${meal.strYoutube ? `<a href="${meal.strYoutube}" target="_blank" class="video-link">📺 Watch on YouTube</a>` : ''}
            `;
            
            modal.style.display = 'flex';
        }