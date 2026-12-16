
import { Routes, Route, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom'
import './App.css'
import { useEffect, useState } from 'react'
import {
  getRestaurants,
  getRestaurantById,
  getMenuItems
} from './services/restaurantService'


function Layout({ children }) {
  return (
    <>
      <header className="navbar">
        <h2 className="brand">Talabat</h2>

        <nav>
          <NavLink to="/restaurants">Restaurants</NavLink>
          <NavLink to="/search">Search</NavLink>
          <NavLink to="/manage/restaurants">Manage Restaurants</NavLink>
          <NavLink to="/manage/menu">Manage Menu</NavLink>
        </nav>
      </header>

      <main className="page-content">
        {children}
      </main>
    </>
  )
}


function RestaurantList() {
  const navigate = useNavigate()
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadRestaurants() {
      try {
        const data = await getRestaurants()
        setRestaurants(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadRestaurants()
  }, [])

  if (loading) {
    return <p>Loading restaurants...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div>
      <h1>Restaurants</h1>
      <p>Discover restaurants and explore their menus.</p>

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
          <div className="restaurant-card" key={restaurant.restaurantId}>
            <h2>{restaurant.name}</h2>

            <p>{restaurant.cuisineCategory}</p>

            <p>Delivery fee: {restaurant.deliveryFee} EGP</p>

            <p>
              Estimated delivery: {restaurant.estimatedDeliveryMinutes} minutes
            </p>

            <button
              onClick={() => navigate(`/restaurants/${restaurant.restaurantId}`)}
            >
              View Restaurant
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}





function SearchRestaurants() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [cuisineCategory, setCuisineCategory] = useState('')
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(e) {
    e.preventDefault()

    setLoading(true)
    setError('')

    try {
      const data = await getRestaurants({
        search,
        cuisineCategory
      })

      setRestaurants(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1>Search Restaurants</h1>
      <p>Find restaurants by name or cuisine.</p>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search restaurant name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={cuisineCategory}
          onChange={(e) => setCuisineCategory(e.target.value)}
        >
          <option value="">All Cuisines</option>
          <option value="Fast Food">Fast Food</option>
          <option value="Italian">Italian</option>
          <option value="Japanese">Japanese</option>
        </select>

        <button type="submit">Search</button>
      </form>

      {loading && <p>Searching...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="restaurant-grid">
          {restaurants.map((restaurant) => (
            <div className="restaurant-card" key={restaurant.restaurantId}>
              <h2>{restaurant.name}</h2>
              <p>{restaurant.cuisineCategory}</p>
              <p>Delivery fee: {restaurant.deliveryFee} EGP</p>
              <p>
                Estimated delivery: {restaurant.estimatedDeliveryMinutes} minutes
              </p>

              <button
                onClick={() =>
                  navigate(`/restaurants/${restaurant.restaurantId}`)
                }
              >
                View Restaurant
              </button>
            </div>
          ))}

          {restaurants.length === 0 && (
            <p>No restaurants found.</p>
          )}
        </div>
      )}
    </div>
  )
}



function RestaurantDetails() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadRestaurant() {
      try {
        const data = await getRestaurantById(id)
        setRestaurant(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadRestaurant()
  }, [id])

  if (loading) {
    return <p>Loading restaurant details...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  if (!restaurant) {
    return <p>Restaurant not found.</p>
  }

  return (
    <div className="restaurant-details">
      <h1>{restaurant.name}</h1>
      <p>Cuisine: {restaurant.cuisineCategory}</p>
      <p>Delivery fee: {restaurant.deliveryFee} EGP</p>
      <p>
        Estimated delivery: {restaurant.estimatedDeliveryMinutes} minutes
      </p>
      <p>
        Status: {restaurant.isActive ? 'Active' : 'Inactive'}
      </p>
      <button
        onClick={() => navigate(`/restaurants/${id}/menu`)}
      >
        View Menu
      </button>
    </div>
  )
}



function MenuDisplay() {
  const { id } = useParams()
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await getMenuItems(id)
        setMenuItems(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadMenu()
  }, [id])

  if (loading) {
    return <p>Loading menu...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div>
      <h1>Restaurant Menu</h1>
      <p>Explore the available food items.</p>

      <div className="menu-grid">
        {menuItems.map((item) => (
          <div className="menu-card" key={item.menuItemId}>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <p className="menu-price">{item.price} EGP</p>
            <p>
              {item.isAvailable ? 'Available' : 'Currently unavailable'}
            </p>
          </div>
        ))}
      </div>

      {menuItems.length === 0 && (
        <p>No menu items found for this restaurant.</p>
      )}
    </div>
  )
}


function RestaurantManagement() {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newRestaurant, setNewRestaurant] = useState({
  name: '',
  cuisineCategory: '',
  deliveryFee: '',
  estimatedDeliveryMinutes: ''
})
const [editingRestaurantId, setEditingRestaurantId] = useState(null)

const [editedRestaurant, setEditedRestaurant] = useState({
  name: '',
  cuisineCategory: '',
  deliveryFee: '',
  estimatedDeliveryMinutes: ''
})

  useEffect(() => {
    async function loadRestaurants() {
      try {
        const data = await getRestaurants()
        setRestaurants(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadRestaurants()
  }, [])

  if (loading) {
    return <p>Loading restaurants...</p>
  }

  if (error) {
    return <p>{error}</p>
  }

  return (
    <div>
      <h1>Restaurant Management</h1>
      <form
  className="management-form"
  onSubmit={(e) => e.preventDefault()}
>
  <h2>Add New Restaurant</h2>

  <input
    type="text"
    placeholder="Restaurant name"
    value={newRestaurant.name}
    onChange={(e) =>
      setNewRestaurant({ ...newRestaurant, name: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Cuisine category"
    value={newRestaurant.cuisineCategory}
    onChange={(e) =>
      setNewRestaurant({
        ...newRestaurant,
        cuisineCategory: e.target.value
      })
    }
    required
  />

  <input
    type="number"
    placeholder="Delivery fee"
    min="0"
    step="0.01"
    value={newRestaurant.deliveryFee}
    onChange={(e) =>
      setNewRestaurant({ ...newRestaurant, deliveryFee: e.target.value })
    }
    required
  />

  <input
    type="number"
    placeholder="Estimated delivery time (minutes)"
    min="1"
    value={newRestaurant.estimatedDeliveryMinutes}
    onChange={(e) =>
      setNewRestaurant({
        ...newRestaurant,
        estimatedDeliveryMinutes: e.target.value
      })
    }
    required
  />

  <button type="submit">Add Restaurant</button>
</form>

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
  <div className="restaurant-card" key={restaurant.restaurantId}>
    {editingRestaurantId === restaurant.restaurantId ? (
      <>
        <h2>Edit Restaurant</h2>

        <input
          type="text"
          placeholder="Restaurant name"
          value={editedRestaurant.name}
          onChange={(e) =>
            setEditedRestaurant({
              ...editedRestaurant,
              name: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Cuisine category"
          value={editedRestaurant.cuisineCategory}
          onChange={(e) =>
            setEditedRestaurant({
              ...editedRestaurant,
              cuisineCategory: e.target.value
            })
          }
        />

        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Delivery fee"
          value={editedRestaurant.deliveryFee}
          onChange={(e) =>
            setEditedRestaurant({
              ...editedRestaurant,
              deliveryFee: e.target.value
            })
          }
        />

        <input
          type="number"
          min="1"
          placeholder="Estimated delivery time"
          value={editedRestaurant.estimatedDeliveryMinutes}
          onChange={(e) =>
            setEditedRestaurant({
              ...editedRestaurant,
              estimatedDeliveryMinutes: e.target.value
            })
          }
        />

        <button
          type="button"
          onClick={() => setEditingRestaurantId(null)}
        >
          Cancel
        </button>
      </>
    ) : (
      <>
        <h2>{restaurant.name}</h2>
        <p>Cuisine: {restaurant.cuisineCategory}</p>
        <p>Delivery Fee: {restaurant.deliveryFee} EGP</p>
        <p>
          Estimated Delivery: {restaurant.estimatedDeliveryMinutes} minutes
        </p>
        <p>Status: {restaurant.isActive ? 'Active' : 'Inactive'}</p>

        <button
          type="button"
          onClick={() => {
            setEditingRestaurantId(restaurant.restaurantId)
            setEditedRestaurant({
              name: restaurant.name,
              cuisineCategory: restaurant.cuisineCategory,
              deliveryFee: String(restaurant.deliveryFee),
              estimatedDeliveryMinutes: String(
                restaurant.estimatedDeliveryMinutes
              )
            })
          }}
        >
          Edit
        </button>
        <button
  type="button"
  onClick={() => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${restaurant.name}?`
    )

    if (confirmed) {
      alert(
        'Deactivate functionality will be connected after authentication integration.'
      )
    }
  }}
>
  Deactivate
</button>
      </>
    )}
  </div>
))}
      </div>
    </div>
  )
}


function MenuManagement() {
  const [restaurants, setRestaurants] = useState([])
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('')
  const [menuItems, setMenuItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [isAvailable, setIsAvailable] = useState('')
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    price: '',
    imageUrl: '',
    isAvailable: true
  })
  const [editingItemId, setEditingItemId] = useState(null)

  const [editedItem, setEditedItem] = useState({
    title: '',
    description: '',
    price: '',
    imageUrl: '',
    isAvailable: true
  })

  // Load restaurants when the page opens
  useEffect(() => {
    async function loadRestaurants() {
      try {
        const data = await getRestaurants()
        setRestaurants(data)

        if (data.length > 0) {
          setSelectedRestaurantId(String(data[0].restaurantId))
        }
      } catch (err) {
        setError(err.message)
      }
    }

    loadRestaurants()
  }, [])

  // Load menu items whenever the selected restaurant changes
  useEffect(() => {
    async function loadMenuItems() {
      if (!selectedRestaurantId) {
        setMenuItems([])
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await getMenuItems(selectedRestaurantId)
        setMenuItems(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadMenuItems()
  }, [selectedRestaurantId])
  async function handleMenuSearch(e) {
  e.preventDefault()

  if (!selectedRestaurantId) {
    setError('Please select a restaurant first.')
    return
  }

  setLoading(true)
  setError('')

  try {
    const data = await getMenuItems(selectedRestaurantId, {
      search,
      minPrice,
      maxPrice,
      isAvailable
    })

    setMenuItems(data)
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}
  return (
    <div>
      <h1>Menu Management</h1>
      <p>Select a restaurant to view its menu items.</p>

      <div className="search-form">
        <select
          value={selectedRestaurantId}
          onChange={(e) => setSelectedRestaurantId(e.target.value)}
        >
          <option value="">Select a restaurant</option>

          {restaurants.map((restaurant) => (
            <option
              key={restaurant.restaurantId}
              value={restaurant.restaurantId}
            >
              {restaurant.name}
            </option>
          ))}
        </select>
      </div>
      <form className="search-form" onSubmit={handleMenuSearch}>

<form className="search-form" onSubmit={(e) => e.preventDefault()}>
  <h2>Add New Menu Item</h2>

  <input
    type="text"
    placeholder="Item name"
    value={newItem.title}
    onChange={(e) =>
      setNewItem({ ...newItem, title: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Description"
    value={newItem.description}
    onChange={(e) =>
      setNewItem({ ...newItem, description: e.target.value })
    }
  />

  <input
    type="number"
    placeholder="Price"
    min="0"
    step="0.01"
    value={newItem.price}
    onChange={(e) =>
      setNewItem({ ...newItem, price: e.target.value })
    }
    required
  />

  <input
    type="text"
    placeholder="Image URL (optional)"
    value={newItem.imageUrl}
    onChange={(e) =>
      setNewItem({ ...newItem, imageUrl: e.target.value })
    }
  />

  <label>
    <input
      type="checkbox"
      checked={newItem.isAvailable}
      onChange={(e) =>
        setNewItem({ ...newItem, isAvailable: e.target.checked })
      }
    />
    Available
  </label>

  <button type="submit">Add Menu Item</button>
</form>

  <input
    type="text"
    placeholder="Search menu item..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />

  <input
    type="number"
    placeholder="Minimum price"
    min="0"
    value={minPrice}
    onChange={(e) => setMinPrice(e.target.value)}
  />

  <input
    type="number"
    placeholder="Maximum price"
    min="0"
    value={maxPrice}
    onChange={(e) => setMaxPrice(e.target.value)}
  />

  <select
    value={isAvailable}
    onChange={(e) => setIsAvailable(e.target.value)}
  >
    <option value="">All items</option>
    <option value="true">Available</option>
    <option value="false">Unavailable</option>
  </select>

  <button type="submit" disabled={loading}>
    Search
  </button>
</form>
      {error && <p>{error}</p>}
      {loading && <p>Loading menu items...</p>}
      {!loading && !error && selectedRestaurantId && (
        <div className="menu-grid">    
{menuItems.map((item) => (
  <div className="menu-card" key={item.menuItemId}>
    {editingItemId === item.menuItemId ? (
      <>
        <h2>Edit Menu Item</h2>

        <input
          type="text"
          placeholder="Item name"
          value={editedItem.title}
          onChange={(e) =>
            setEditedItem({ ...editedItem, title: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Description"
          value={editedItem.description}
          onChange={(e) =>
            setEditedItem({ ...editedItem, description: e.target.value })
          }
        />

        <input
          type="number"
          placeholder="Price"
          min="0"
          step="0.01"
          value={editedItem.price}
          onChange={(e) =>
            setEditedItem({ ...editedItem, price: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Image URL"
          value={editedItem.imageUrl}
          onChange={(e) =>
            setEditedItem({ ...editedItem, imageUrl: e.target.value })
          }
        />

        <label>
          <input
            type="checkbox"
            checked={editedItem.isAvailable}
            onChange={(e) =>
              setEditedItem({
                ...editedItem,
                isAvailable: e.target.checked
              })
            }
          />
          Available
        </label>

        <button type="button" onClick={() => setEditingItemId(null)}>
          Cancel
        </button>
      </>
    ) : (
      <>
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <p className="menu-price">{item.price} EGP</p>
        <p>
          Availability: {item.isAvailable ? 'Available' : 'Unavailable'}
        </p>

        <button
          type="button"
          onClick={() => {
            setEditingItemId(item.menuItemId)
            setEditedItem({
              title: item.title,
              description: item.description || '',
              price: String(item.price),
              imageUrl: item.imageUrl || '',
              isAvailable: item.isAvailable
            })
          }}
        >
          Edit
        </button>
        <button
  type="button"
  onClick={() => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${item.title}?`
    )

    if (confirmed) {
      alert('Delete functionality will be connected after authentication integration.')
    }
  }}
>
  Delete
</button>
      </>
    )}
  </div>
))}


          {menuItems.length === 0 && (
            <p>No menu items found for this restaurant.</p>
          )}
        </div>
      )}

      {restaurants.length === 0 && !error && (
        <p>No restaurants available.</p>
      )}
    </div>
  )
}


function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/restaurants" replace />} />

        <Route path="/restaurants" element={<RestaurantList />} />
        <Route path="/search" element={<SearchRestaurants />} />
        <Route path="/restaurants/:id" element={<RestaurantDetails />} />
        <Route path="/restaurants/:id/menu" element={<MenuDisplay />} />

        <Route path="/manage/restaurants" element={<RestaurantManagement />} />
        <Route path="/manage/menu" element={<MenuManagement />} />

        <Route path="*" element={<h1>Page Not Found</h1>} />
      </Routes>
    </Layout>
  )
}

export default App