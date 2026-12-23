
const API_BASE_URL = 'http://localhost:5151/api'

// Get all active restaurants (for customers)
export async function getRestaurants(filters = {}) {
  const queryParams = new URLSearchParams()

  queryParams.append('isActive', 'true')

  if (filters.search?.trim()) {
    queryParams.append('search', filters.search.trim())
  }

  if (filters.cuisineCategory) {
    queryParams.append('cuisineCategory', filters.cuisineCategory)
  }

  const response = await fetch(
    `${API_BASE_URL}/restaurants?${queryParams.toString()}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch restaurants')
  }

  return await response.json()
}

// Get only the logged-in owner's restaurants
export async function getMyRestaurants(token) {
  const response = await fetch(
    `${API_BASE_URL}/restaurants/my-restaurants`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  )

  if (!response.ok) {
    throw new Error('Failed to fetch your restaurants')
  }

  return await response.json()
}

// Get restaurant details
export async function getRestaurantById(id) {
  const response = await fetch(`${API_BASE_URL}/restaurants/${id}`)

  if (!response.ok) {
    throw new Error('Failed to fetch restaurant details')
  }

  return await response.json()
}

// Get restaurant menu items
export async function getMenuItems(restaurantId, filters = {}) {
  const queryParams = new URLSearchParams()

  if (filters.search?.trim()) {
    queryParams.append('search', filters.search.trim())
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    queryParams.append('minPrice', filters.minPrice)
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    queryParams.append('maxPrice', filters.maxPrice)
  }

  if (filters.isAvailable !== undefined && filters.isAvailable !== '') {
    queryParams.append('isAvailable', filters.isAvailable)
  }

  const response = await fetch(
    `${API_BASE_URL}/restaurants/${restaurantId}/menu-items?${queryParams.toString()}`
  )

  if (!response.ok) {
    throw new Error('Failed to fetch menu items')
  }

  return await response.json()
}

// Create restaurant
export async function createRestaurant(restaurantData, token) {
  const response = await fetch(`${API_BASE_URL}/restaurants`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(restaurantData)
  })

  if (!response.ok) {
    throw new Error('Failed to create restaurant')
  }

  return await response.json()
}

// Update restaurant
export async function updateRestaurant(id, restaurantData, token) {
  const response = await fetch(`${API_BASE_URL}/restaurants/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(restaurantData)
  })

  if (!response.ok) {
    throw new Error('Failed to update restaurant')
  }

  return await response.json()
}

// Deactivate restaurant
export async function deleteRestaurant(id, token) {
  const response = await fetch(`${API_BASE_URL}/restaurants/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to deactivate restaurant')
  }
}

// Create menu item
export async function createMenuItem(restaurantId, menuItemData, token) {
  const response = await fetch(
    `${API_BASE_URL}/restaurants/${restaurantId}/menu-items`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(menuItemData)
    }
  )

  if (!response.ok) {
    throw new Error('Failed to create menu item')
  }

  return await response.json()
}

// Update menu item
export async function updateMenuItem(id, menuItemData, token) {
  const response = await fetch(`${API_BASE_URL}/menuitems/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(menuItemData)
  })

  if (!response.ok) {
    throw new Error('Failed to update menu item')
  }

  return await response.json()
}

// Delete menu item
export async function deleteMenuItem(id, token) {
  const response = await fetch(`${API_BASE_URL}/menuitems/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!response.ok) {
    throw new Error('Failed to delete menu item')
  }
}
