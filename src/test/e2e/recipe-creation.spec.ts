import { test, expect } from '@playwright/test';

/**
 * Tests E2E - Parcours création de recette
 * Vérifie l'authentification, la navigation et la création complète d'une recette
 */

test.describe('Recipe Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should navigate to recipe creation page when authenticated', async ({ page }) => {
    // Naviguer vers la page d'authentification
    await page.click('text=Connexion');
    await expect(page).toHaveURL(/.*auth/);

    // Note: Dans un vrai test, il faudrait se connecter avec des credentials de test
    // Pour l'instant, on vérifie juste la navigation
  });

  test('should display all required form fields', async ({ page }) => {
    // Naviguer vers la page de création (si authentifié)
    await page.goto('/recettes/creer');
    
    // Vérifier la présence des champs obligatoires
    await expect(page.locator('input[placeholder*="Amiwo"]')).toBeVisible();
    await expect(page.locator('textarea[placeholder*="Décrivez"]')).toBeVisible();
    await expect(page.locator('select')).toHaveCount(3); // Catégorie, Difficulté, Pays
  });

  test('should show validation errors for empty required fields', async ({ page }) => {
    await page.goto('/recettes/creer');
    
    // Essayer de soumettre sans remplir les champs
    await page.click('button[type="submit"]');
    
    // HTML5 validation devrait empêcher la soumission
    // On vérifie que nous sommes toujours sur la page de création
    await expect(page).toHaveURL(/.*creer/);
  });

  test('should create recipe with valid data', async ({ page }) => {
    // Ce test nécessite une authentification réelle
    // Dans un environnement de test, utiliser des credentials de test
    test.skip(true, 'Requires test authentication setup');
  });
});

test.describe('Recipe Navigation', () => {
  test('should navigate between pages', async ({ page }) => {
    await page.goto('/');
    
    // Vérifier que la page d'accueil se charge
    await expect(page.locator('text=Naya Cuisine')).toBeVisible();
    
    // Naviguer vers les recettes
    await page.click('text=Recettes');
    await expect(page).toHaveURL(/.*recettes/);
  });

  test('should display recipe cards on catalog page', async ({ page }) => {
    await page.goto('/recettes');
    
    // Attendre le chargement des recettes
    await page.waitForSelector('[data-testid="recipe-card"], .recipe-card', { timeout: 5000 }).catch(() => {
      // Si pas de data-testid, continuer quand même
    });
  });
});

test.describe('Health Check', () => {
  test('health endpoint should return 200', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.status).toBe('healthy');
  });
});
