import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import RestaurantReviews from './pages/RestaurantReviews';
import Dashboard from './pages/Dashboard';
import MyOrders from './pages/MyOrders';
import { cartService } from './services/CartService';
import RestaurantOrders from './pages/RestaurantOrders';
import AccountSettings from './pages/AccountSettings';
import Checkout from './pages/Checkout';
import {
  getRestaurants,
  getMyRestaurants,
  getRestaurantById,
  getMenuItems,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem
} from './services/restaurantService';
import OrderDetails from "./pages/OrderDetails";
import AdminRestaurants from './pages/AdminRestaurants';
import './App.css';
import AiAssistantLauncher from './AiAssistantLauncher';

const cuisineIcons = {
  'Fast Food': '🍔',
  Burgers: '🍔',
  Italian: '🍕',
  Japanese: '🍣',
  Chicken: '🍗',
  Desserts: '🍰'
};
const getToken = () => localStorage.getItem('token');

// icon, title, text, restaurant ID
// icon, title, text, cuisines
const categories = [
  ['🍔', 'Burgers', 'Juicy and delicious', ['Burgers', 'Fast Food']],
  ['🍕', 'Pizza', 'Fresh from the oven', ['Pizza', 'Italian']],
  ['🍗', 'Chicken', 'Perfectly prepared', ['Chicken']],
  ['🍰', 'Desserts', 'Something sweet', ['Desserts']]
];

function StaffHome({ user }) {
  const cards = user.role === 'Admin'
    ? [
        ['📊', 'Dashboard', 'See the overview', '/dashboard']
      ]
    : [
        ['🧾', 'Orders', 'See incoming orders', '/manage/orders'],
        ['📋', 'Menu', 'Add and edit dishes', '/manage/menu']
    ]

  return (
    <div className="home-page">
      <section className="home-categories">
        <div className="section-heading">
          <div>
            <span className="section-tag">MANAGE</span>
            <h2>Welcome, {user.fullName?.split(' ')[0] || 'there'}!</h2>
            <p>What would you like to do?</p>
          </div>
        </div>
        <div className="category-grid">
          {cards.map(([icon, title, text, path]) => (
            <Link to={path} className="category-card" key={title}>
              <span>{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Home() {
  const { user } = useAuth();


  if (user?.role === 'Admin' || user?.role === 'RestaurantOwner') {
  return <StaffHome user={user} />;}

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-content">
          <span className="hero-tag">WELCOME TO TALABAT</span>
          <h1>
            Hello, {user?.fullName?.split(' ')[0] || 'there'}!
            <br />
            What are you craving today?
          </h1>
          <p>
            Discover delicious meals, explore your favorite restaurants,
            and enjoy a great food experience.
          </p>
          <div className="hero-buttons">
            <Link to="/restaurants" className="hero-primary-btn">Explore Restaurants →</Link>
            {user?.role === 'Customer' && (
              <Link to="/cart" className="hero-secondary-btn">View My Cart</Link>
            )}
          </div>
        </div>
        <div className="hero-decoration">
          <span>🍔</span>
          <span>🍕</span>
          <span>🍟</span>
          <span>🥤</span>
        </div>
      </section>

      <section className="home-categories">
        <div className="section-heading">
          <div>
            <span className="section-tag">EXPLORE</span>
            <h2>What are you in the mood for?</h2>
            <p>Find something delicious to enjoy.</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.map(([icon, title, text, cuisines]) => (
            <Link
              to={`/restaurants?cuisine=${encodeURIComponent(cuisines.join(','))}`}
              className="category-card"
              key={title}
            >
              <span>{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-promo">
        <div>
          <span>YOUR NEXT MEAL IS WAITING</span>
          <h2>Good food. Great moments.</h2>
          <p>Explore restaurants and find your next favorite meal.</p>
        </div>
        <Link to="/search">Browse Now →</Link>
      </section>
    </div>
  );
}

function Layout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="navbar">
        <h2 className="brand">Talabat</h2>
        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/restaurants">Restaurants</NavLink>
          {user?.role !== 'RestaurantOwner' && <NavLink to="/search">Search</NavLink>}

          {user?.role === 'Customer' && (
            <>
              <NavLink to="/my-orders">My Orders</NavLink>
              <NavLink to="/cart">Cart</NavLink>
            </>
          )}

          {user?.role === 'RestaurantOwner' && (
            <NavLink to="/manage/menu">Manage Menu</NavLink>
          )}
          {user?.role === 'RestaurantOwner' && <NavLink to="/manage/orders">Orders</NavLink>}
          {user?.role === 'Admin' && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user?.role === 'Admin' && <NavLink to="/admin/restaurants">Restaurants & Owners</NavLink>}
          {user && (<NavLink to="/account-settings">Account Settings</NavLink>)}

          {user ? (
            <button type="button" className="logout-btn" onClick={logout}>
              Logout
            </button>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="page-content">
        <Outlet />
      </main>
      <AiAssistantLauncher />
    </>
  );
}

function RestaurantCard({ restaurant, menuLink = false }) {
  const path = `/restaurants/${restaurant.restaurantId}`;

  return (
    <article className="shop-card">
      <div className="shop-banner">{cuisineIcons[restaurant.cuisineCategory] || '🍽️'}</div>
      <div className="shop-body">
        <h2>{restaurant.name}</h2>
        <span className="shop-tag">{restaurant.cuisineCategory}</span>
        <div className="shop-info">
          <span>🛵 {restaurant.deliveryFee} EGP</span>
          <span>⏱ {restaurant.estimatedDeliveryMinutes} min</span>
        </div>
        <Link className="shop-button" to={menuLink ? `${path}/menu` : path}>
          {menuLink ? 'View Menu' : 'View Restaurant'}
        </Link>
      </div>
    </article>
  );
}

function useRestaurants(mine = false) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const request = mine ? getMyRestaurants(getToken()) : getRestaurants();

    request
      .then(setRestaurants)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [mine]);

  return { restaurants, setRestaurants, loading, error };
}

function RestaurantList({ menuLink = false }) {
  const { user } = useAuth();
  const isOwner = user?.role === 'RestaurantOwner';
  const { restaurants, loading, error } = useRestaurants(isOwner);

  const [params] = useSearchParams();
  const wanted = params.get('cuisine')?.split(',');
  const shown = wanted
    ? restaurants.filter((r) => wanted.includes(r.cuisineCategory))
    : restaurants;

  if (loading) return <p>Loading restaurants...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>{isOwner ? 'My Restaurants' : menuLink ? 'Menu' : 'Restaurants'}</h1>
      <p>
        {menuLink
          ? 'Choose a restaurant to see its dishes.'
          : 'Discover restaurants and explore their menus.'}
      </p>
      {wanted && (
        <Link to="/restaurants" className="filter-reset">← Show all restaurants</Link>
      )}
      {shown.length === 0 && (
        <div className="empty-state">
          <span>🍽️</span>
          <h3>No restaurants found</h3>
          <p>There are no restaurants in this category yet.</p>
        </div>
      )}
      <div className="restaurant-grid">
        {shown.map((r) => (
          <RestaurantCard key={r.restaurantId} restaurant={r} menuLink={menuLink} />
        ))}
      </div>
    </div>
  );
}

function SearchRestaurants() {
  const [search, setSearch] = useState('');
  const [cuisineCategory, setCuisineCategory] = useState('');
  const [restaurants, setRestaurants] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { restaurants: allRestaurants } = useRestaurants();
  const cuisines = [...new Set(allRestaurants.map((r) => r.cuisineCategory))]
  .filter(Boolean)
  .sort();

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      setRestaurants(await getRestaurants({ search, cuisineCategory }));
      setSearched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
        <select value={cuisineCategory} onChange={(e) => setCuisineCategory(e.target.value)}>
          <option value="">All Cuisines</option>
          {cuisines.map((cuisine) => (
            <option key={cuisine} value={cuisine}>{cuisine}</option>
          ))}
        </select>
        <button type="submit">Search</button>
      </form>

      {loading && <p>Searching...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <div className="restaurant-grid">
          {restaurants.map((r) => (
            <RestaurantCard key={r.restaurantId} restaurant={r} />
          ))}
          {searched && restaurants.length === 0 && <p>No restaurants found.</p>}
        </div>
      )}
    </div>
  );
}

function RestaurantDetails() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getRestaurantById(id)
      .then(setRestaurant)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading restaurant details...</p>;
  if (error) return <p>{error}</p>;
  if (!restaurant) return <p>Restaurant not found.</p>;

  
return (
  <main className="restaurant-details-page">
    <Link
      className="continue-shopping-btn"
      to="/restaurants"
    >
      ← Back to Restaurants
    </Link>

    <section className="detail-card">
      <div className="detail-banner">
        {cuisineIcons[restaurant.cuisineCategory] || '🍽️'}
      </div>

      <div className="detail-body">
        <div className="restaurant-title-row">
          <div>
            <span className="shop-tag">{restaurant.cuisineCategory}</span>
            <h1>{restaurant.name}</h1>
            <p className="restaurant-description">
              Discover delicious meals and enjoy ordering from this restaurant.
            </p>
          </div>

          <span className={`restaurant-status ${restaurant.isActive ? 'active' : 'inactive'}`}>
            {restaurant.isActive ? '● Open' : '● Inactive'}
          </span>
        </div>

        <div className="detail-stats">
          <div className="detail-stat">
            <span>🛵</span>
            <div>
              <small>Delivery Fee</small>
              <strong>{restaurant.deliveryFee} EGP</strong>
            </div>
          </div>

          <div className="detail-stat">
            <span>⏱️</span>
            <div>
              <small>Delivery Time</small>
              <strong>{restaurant.estimatedDeliveryMinutes} min</strong>
            </div>
          </div>
        </div>

        <div className="detail-actions">
          <Link className="shop-button" to={`/restaurants/${id}/menu`}>
            Explore Menu →
          </Link>

          <Link className="shop-button outline" to={`/restaurants/${id}/reviews`}>
            ⭐ Customer Reviews
          </Link>
        </div>
      </div>
    </section>
  </main>
);

}

function MenuDisplay() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getMenuItems(id)
      .then(setMenuItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleAddToCart(item) {
    try {
      await cartService.add(token, item.menuItemId, 1);
      setMessage(`${item.title} was added to your cart.`);
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (loading) return <p>Loading menu...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="menu-page">
      <div className="menu-header">
        <Link
          className="continue-shopping-btn"
          to={`/restaurants/${id}`}
        >
          ← Back to Restaurant
        </Link>

        <h1>Restaurant Menu</h1>

        {user?.role === 'Customer' && (
          <Link to="/cart">View Cart →</Link>
        )}
      </div>

      {message && <p className="menu-message">{message}</p>}

      <div className="menu-grid">
        {menuItems.map((item) => (
          <div className="menu-card" key={item.menuItemId}>
            {item.imageUrl && (
              <img className="menu-image" src={item.imageUrl} alt={item.title} />
            )}
            <h2>{item.title}</h2>
            <p>{item.description}</p>
            <p className="menu-price">{item.price} EGP</p>
            {user?.role === 'Customer' && (
              <button
                type="button"
                disabled={!item.isAvailable}
                onClick={() => handleAddToCart(item)}
              >
                {item.isAvailable ? 'Add to Cart' : 'Unavailable'}
              </button>
            )}
          </div>
        ))}
      </div>

      {menuItems.length === 0 && <p>No menu items found for this restaurant.</p>}
    </div>
  );
}

const restaurantFields = [
  { key: 'name', placeholder: 'Restaurant name' },
  { key: 'cuisineCategory', placeholder: 'Cuisine category' },
  { key: 'deliveryFee', placeholder: 'Delivery fee', type: 'number', min: '0', step: '0.01' },
  { key: 'estimatedDeliveryMinutes', placeholder: 'Estimated delivery time (minutes)', type: 'number', min: '1' }
];

const itemFields = [
  { key: 'title', placeholder: 'Item name', required: true },
  { key: 'description', placeholder: 'Description' },
  { key: 'price', placeholder: 'Price', type: 'number', min: '0', step: '0.01', required: true },
  { key: 'imageUrl', placeholder: 'Image URL (optional)' }
];

const emptyRestaurant = { name: '', cuisineCategory: '', deliveryFee: '', estimatedDeliveryMinutes: '' };
const emptyItem = { title: '', description: '', price: '', imageUrl: '', isAvailable: true };

function Fields({ fields, values, onChange, required }) {
  return fields.map(({ key, ...props }) => (
    <input
      type="text"
      required={required}
      {...props}
      key={key}
      value={values[key]}
      onChange={(e) => onChange({ ...values, [key]: e.target.value })}
    />
  ));
}

function AvailableBox({ values, onChange }) {
  return (
    <label>
      <input
        type="checkbox"
        checked={values.isAvailable}
        onChange={(e) => onChange({ ...values, isAvailable: e.target.checked })}
      />
      Available
    </label>
  );
}

function RestaurantManagement() {
  const { restaurants, setRestaurants, loading, error } = useRestaurants(true);
  const [newRestaurant, setNewRestaurant] = useState(emptyRestaurant);
  const [editingId, setEditingId] = useState(null);
  const [edited, setEdited] = useState(emptyRestaurant);

  const toRequest = (form, isActive) => ({
    name: form.name,
    cuisineCategory: form.cuisineCategory,
    deliveryFee: Number(form.deliveryFee),
    estimatedDeliveryMinutes: Number(form.estimatedDeliveryMinutes),
    isActive
  });

  async function handleAdd(e) {
    e.preventDefault();
    try {
      const created = await createRestaurant(toRequest(newRestaurant, true), getToken());
      setRestaurants((prev) => [...prev, created]);
      setNewRestaurant(emptyRestaurant);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleSave(restaurant) {
    try {
      const updated = await updateRestaurant(
        restaurant.restaurantId,
        toRequest(edited, restaurant.isActive),
        getToken()
      );
      setRestaurants((prev) =>
        prev.map((r) => (r.restaurantId === updated.restaurantId ? updated : r))
      );
      setEditingId(null);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeactivate(restaurant) {
    if (!window.confirm(`Are you sure you want to deactivate ${restaurant.name}?`)) return;
    try {
      await deleteRestaurant(restaurant.restaurantId, getToken());
      setRestaurants((prev) =>
        prev.map((r) =>
          r.restaurantId === restaurant.restaurantId ? { ...r, isActive: false } : r
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  function startEdit(restaurant) {
    setEditingId(restaurant.restaurantId);
    setEdited({
      name: restaurant.name,
      cuisineCategory: restaurant.cuisineCategory,
      deliveryFee: String(restaurant.deliveryFee),
      estimatedDeliveryMinutes: String(restaurant.estimatedDeliveryMinutes)
    });
  }

  if (loading) return <p>Loading restaurants...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>Restaurant Management</h1>

      <form className="management-form" onSubmit={handleAdd}>
        <h2>Add New Restaurant</h2>
        <Fields fields={restaurantFields} values={newRestaurant} onChange={setNewRestaurant} required />
        <button type="submit">Add Restaurant</button>
      </form>

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
          <div className="restaurant-card" key={restaurant.restaurantId}>
            {editingId === restaurant.restaurantId ? (
              <>
                <h2>Edit Restaurant</h2>
                <Fields fields={restaurantFields} values={edited} onChange={setEdited} />
                <button type="button" onClick={() => handleSave(restaurant)}>Save</button>
                <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
              </>
            ) : (
              <>
                <h2>{restaurant.name}</h2>
                <p>Cuisine: {restaurant.cuisineCategory}</p>
                <p>Delivery Fee: {restaurant.deliveryFee} EGP</p>
                <p>Estimated Delivery: {restaurant.estimatedDeliveryMinutes} minutes</p>
                <p>Status: {restaurant.isActive ? 'Active' : 'Inactive'}</p>
                <button type="button" onClick={() => startEdit(restaurant)}>Edit</button>
                <button type="button" onClick={() => handleDeactivate(restaurant)}>Deactivate</button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MenuManagement() {
  const { restaurants, error: restaurantsError } = useRestaurants(true);
  const [selectedId, setSelectedId] = useState('');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', minPrice: '', maxPrice: '', isAvailable: '' });
  const [newItem, setNewItem] = useState(emptyItem);
  const [editingId, setEditingId] = useState(null);
  const [edited, setEdited] = useState(emptyItem);

  const restaurantId = selectedId || String(restaurants[0]?.restaurantId ?? '');
  const setFilter = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  async function loadItems(id, options) {
    setLoading(true);
    setError('');

    try {
      setMenuItems(await getMenuItems(id, options));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (restaurantId) loadItems(restaurantId);
  }, [restaurantId]);

  function handleSearch(e) {
    e.preventDefault();
    if (restaurantId) loadItems(restaurantId, filters);
  }

  async function handleAdd(e) {
    e.preventDefault();

    if (!restaurantId) {
      alert('Please select a restaurant first.');
      return;
    }

    try {
      const created = await createMenuItem(
        restaurantId,
        { ...newItem, price: Number(newItem.price) },
        getToken()
      );
      setMenuItems((prev) => [...prev, created]);
      setNewItem(emptyItem);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleSave(id) {
    try {
      const updated = await updateMenuItem(
        id,
        { ...edited, price: Number(edited.price) },
        getToken()
      );
      setMenuItems((prev) => prev.map((m) => (m.menuItemId === id ? updated : m)));
      setEditingId(null);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Are you sure you want to delete ${item.title}?`)) return;

    try {
      await deleteMenuItem(item.menuItemId, getToken());
      setMenuItems((prev) => prev.filter((m) => m.menuItemId !== item.menuItemId));
    } catch (err) {
      alert(err.message);
    }
  }

  function startEdit(item) {
    setEditingId(item.menuItemId);
    setEdited({
      title: item.title,
      description: item.description || '',
      price: String(item.price),
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable
    });
  }

  return (
    <div className="menu-manage">
      <h1>Menu Management</h1>
      <p>Select a restaurant to view its menu items.</p>

      <div className="search-form">
        <select value={restaurantId} onChange={(e) => setSelectedId(e.target.value)}>
          {restaurants.map((r) => (
            <option key={r.restaurantId} value={r.restaurantId}>{r.name}</option>
          ))}
        </select>
      </div>

      <form className="search-form" onSubmit={handleAdd}>
        <h2>Add New Menu Item</h2>
        <Fields fields={itemFields} values={newItem} onChange={setNewItem} />
        <AvailableBox values={newItem} onChange={setNewItem} />
        <button type="submit">Add Menu Item</button>
      </form>

      <form className="search-form" onSubmit={handleSearch}>
        <input type="text" placeholder="Search menu item..." value={filters.search} onChange={setFilter('search')} />
        <input type="number" placeholder="Minimum price" min="0" value={filters.minPrice} onChange={setFilter('minPrice')} />
        <input type="number" placeholder="Maximum price" min="0" value={filters.maxPrice} onChange={setFilter('maxPrice')} />
        <select value={filters.isAvailable} onChange={setFilter('isAvailable')}>
          <option value="">All items</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>
        <button type="submit" disabled={loading}>Search</button>
      </form>

      {(restaurantsError || error) && <p>{restaurantsError || error}</p>}
      {loading && <p>Loading menu items...</p>}

      {!loading && !error && restaurantId && (
        <div className="menu-grid">
          {menuItems.map((item) => (
            <div className="menu-card" key={item.menuItemId}>
              {editingId === item.menuItemId ? (
                <>
                  <h2>Edit Menu Item</h2>
                  <Fields fields={itemFields} values={edited} onChange={setEdited} />
                  <AvailableBox values={edited} onChange={setEdited} />
                  <button type="button" onClick={() => handleSave(item.menuItemId)}>Save</button>
                  <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <p className="menu-price">{item.price} EGP</p>
                  <p>Availability: {item.isAvailable ? 'Available' : 'Unavailable'}</p>
                  <button type="button" onClick={() => startEdit(item)}>Edit</button>
                  <button type="button" onClick={() => handleDelete(item)}>Delete</button>
                </>
              )}
            </div>
          ))}
          {menuItems.length === 0 && <p>No menu items found for this restaurant.</p>}
        </div>
      )}
    </div>
  );
}




function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Layout />}>

        {/* Login and Register */}
        <Route
          path="login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="register"
          element={user ? <Navigate to="/" replace /> : <Register />}
        />

        {/* Public pages */}
        <Route index element={<Home />} />
        <Route path="restaurants" element={<RestaurantList />} />
        <Route path="restaurants/:id" element={<RestaurantDetails />} />
        <Route path="restaurants/:id/menu" element={<MenuDisplay />} />
        <Route path="restaurants/:id/reviews" element={<RestaurantReviews />} />

        {/* Customer and Admin pages */}
        <Route element={<ProtectedRoute allowedRoles={['Customer', 'Admin']} />}>
          <Route path="search" element={<SearchRestaurants />} />
        </Route>

        {/* Customer pages */}
        <Route element={<ProtectedRoute allowedRoles={['Customer']} />}>
          <Route path="cart" element={<Cart />} />
          <Route path="my-orders" element={<MyOrders />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="OrderDetails/:id" element={<OrderDetails />} />
        </Route>

        {/* Restaurant Owner pages */}
        <Route element={<ProtectedRoute allowedRoles={['RestaurantOwner']} />}>
          <Route path="manage/menu" element={<MenuManagement />} />
          <Route path="manage/orders" element={<RestaurantOrders />} />
        </Route>

        {/* Admin pages */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="admin/restaurants" element={<AdminRestaurants />} />
        </Route>

        {/* Account Settings - All logged-in users */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={['Customer', 'RestaurantOwner', 'Admin']}
            />
          }
        >
          <Route
            path="account-settings"
            element={<AccountSettings />}
          />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Route>
    </Routes>
  );
}




export default App;