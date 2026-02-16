document.getElementById('searchButton').addEventListener('click', async () => {
    const query = document.getElementById('searchInput').value.toLowerCase().trim();
    const recipeResults = document.getElementById('recipeResults');
    recipeResults.innerHTML = ''; // Clear previous results
  
    if (!query) {
      recipeResults.innerHTML = '<p class="placeholder">Please enter a recipe name or ingredient.</p>';
      return;
    }
  
    try {
        
      const response = await fetch('Cleaned_Indian_Food_Dataset.csv');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.text();
  
      const rows = data.split('\n').slice(1); // Skip header row
      const recipes = rows.map(row => {
        const columns = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // proper comma split ignoring commas inside quotes
        if (columns.length === 9) {
          const clean = s => s.trim().replace(/^"(.*)"$/, '$1');
          const [name, ingredients, totalTime, cuisine, instructions, url, cleanedIngredients] = columns.slice(0,7).map(clean);
          return { name, ingredients, totalTime, cuisine, instructions, url, cleanedIngredients };
        }
        return null;
      }).filter(r => r !== null);
  
      const filteredRecipes = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(query) || recipe.cleanedIngredients.toLowerCase().includes(query)
      );
  
      if (filteredRecipes.length === 0) {
        recipeResults.innerHTML = '<p class="placeholder">No recipes found. Try another search term.</p>';
        return;
      }
  
      filteredRecipes.forEach(recipe => {
        const recipeCard = document.createElement('article');
        recipeCard.tabIndex = 0;
        recipeCard.className = 'recipe-card';
        recipeCard.innerHTML = `
          <h3>${recipe.name}</h3>
          <p><strong>Ingredients:</strong> ${recipe.ingredients}</p>
          <p><strong>Total Time:</strong> ${recipe.totalTime} mins</p>
          <p><strong>Cuisine:</strong> ${recipe.cuisine}</p>
          <p class="instructions-text"><strong>Instructions:</strong> ${recipe.instructions}</p>
          <a href="${recipe.url}" target="_blank" rel="noopener noreferrer" aria-label="View full recipe for ${recipe.name}">
            View Full Recipe
            <span class="material-icons" aria-hidden="true">open_in_new</span>
          </a>
        `;
        recipeResults.appendChild(recipeCard);
      });
    } catch (error) {
      console.error('Error fetching the dataset:', error);
      recipeResults.innerHTML = '<p class="placeholder">Error loading recipes. Please try again later.</p>';
    }
  });
  
  // Enter key triggers search
  document.getElementById('searchInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('searchButton').click();
    }
  });
  
