import { apiService } from './api';
import { MenuItem, PaginatedResponse } from '../types';

interface MenuItemsResponse extends PaginatedResponse<MenuItem> {
  menuItems: MenuItem[];
  categories: string[];
}

interface CategoriesResponse {
  categories: Array<{
    _id: string;
    count: number;
    avgPrice: number;
  }>;
}

class MenuService {
  async getMenuItems(params: {
    category?: string;
    search?: string;
    available?: boolean;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: string;
  } = {}): Promise<MenuItemsResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    return apiService.get(`/menu?${queryParams.toString()}`);
  }

  async getMenuItem(id: string): Promise<{ menuItem: MenuItem }> {
    return apiService.get(`/menu/${id}`);
  }

  async getCategories(): Promise<CategoriesResponse> {
    return apiService.get('/menu/categories');
  }

  async getPopularItems(limit: number = 10): Promise<{ popularItems: MenuItem[] }> {
    return apiService.get(`/menu/popular/items?limit=${limit}`);
  }

  async createMenuItem(menuItemData: FormData): Promise<{ message: string; menuItem: MenuItem }> {
    return apiService.post('/menu', menuItemData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async updateMenuItem(id: string, menuItemData: FormData): Promise<{ message: string; menuItem: MenuItem }> {
    return apiService.put(`/menu/${id}`, menuItemData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }

  async deleteMenuItem(id: string): Promise<{ message: string }> {
    return apiService.delete(`/menu/${id}`);
  }

  async toggleAvailability(id: string, isAvailable: boolean): Promise<{ message: string; menuItem: MenuItem }> {
    return apiService.put(`/menu/${id}/availability`, { isAvailable });
  }

  async rateMenuItem(id: string, rating: number): Promise<{ message: string; ratings: { average: number; count: number } }> {
    return apiService.post(`/menu/${id}/rate`, { rating });
  }

  // Helper method to create FormData for menu item
  createMenuItemFormData(data: {
    name: string;
    description: string;
    price: number;
    category: string;
    subcategory?: string;
    ingredients: string[];
    allergens: string[];
    dietary: string[];
    spicyLevel: number;
    preparationTime: number;
    calories?: number;
    isAvailable: boolean;
    isSpecial: boolean;
    discountPercentage: number;
    modifiers: any[];
    nutritionInfo?: any;
    image?: File;
  }): FormData {
    const formData = new FormData();
    
    // Add basic fields
    formData.append('name', data.name);
    formData.append('description', data.description);
    formData.append('price', data.price.toString());
    formData.append('category', data.category);
    
    if (data.subcategory) {
      formData.append('subcategory', data.subcategory);
    }
    
    formData.append('spicyLevel', data.spicyLevel.toString());
    formData.append('preparationTime', data.preparationTime.toString());
    
    if (data.calories) {
      formData.append('calories', data.calories.toString());
    }
    
    formData.append('isAvailable', data.isAvailable.toString());
    formData.append('isSpecial', data.isSpecial.toString());
    formData.append('discountPercentage', data.discountPercentage.toString());
    
    // Add arrays as JSON strings
    formData.append('ingredients', JSON.stringify(data.ingredients));
    formData.append('allergens', JSON.stringify(data.allergens));
    formData.append('dietary', JSON.stringify(data.dietary));
    formData.append('modifiers', JSON.stringify(data.modifiers));
    
    if (data.nutritionInfo) {
      formData.append('nutritionInfo', JSON.stringify(data.nutritionInfo));
    }
    
    // Add image if provided
    if (data.image) {
      formData.append('image', data.image);
    }
    
    return formData;
  }
}

export const menuService = new MenuService();
export default menuService;