
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://127.0.0.1:5000";

const emptyForm = {
  medicine_name: "",
  category: "",
  quantity: "",
  expiry_date: "",
  batch_number: "",
};

function getExpiryStatus(expiryDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(`${expiryDate}T00:00:00`);
  const difference = Math.ceil(
    (expiry - today) / (1000 * 60 * 60 * 24)
  );

  if (difference < 0) return "Expired";
  if (difference <= 30) return "Near Expiry";
  return "Valid";
}

function App() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Fetch medicines from Flask API
  const fetchMedicines = async () => {
    try {
      setError("");
      const response = await axios.get(`${API}/medicines`);
      setMedicines(response.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Unable to load medicines. Check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or update medicine
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      const data = {
        ...form,
        quantity: Number(form.quantity),
      };

      if (editingId !== null) {
        await axios.put(`${API}/medicines/${editingId}`, data);
        setMessage("Medicine updated successfully!");
      } else {
        await axios.post(`${API}/medicines`, data);
        setMessage("Medicine added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchMedicines();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to save medicine."
      );
    }
  };

  // Open form for editing
  const handleEdit = (medicine) => {
    setForm({
      medicine_name: medicine.medicine_name || "",
      category: medicine.category || "",
      quantity: medicine.quantity,
      expiry_date: medicine.expiry_date,
      batch_number: medicine.batch_number || "",
    });

    setEditingId(medicine.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // Delete medicine
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await axios.delete(`${API}/medicines/${id}`);

      setMessage("Medicine deleted successfully!");
      await fetchMedicines();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to delete medicine."
      );
    }
  };

  // Open a fresh Add Medicine form
  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // Dashboard calculations
  const totalStock = medicines.reduce(
    (total, medicine) => total + Number(medicine.quantity),
    0
  );

  const expired = medicines.filter(
    (medicine) => getExpiryStatus(medicine.expiry_date) === "Expired"
  ).length;

  const nearExpiry = medicines.filter(
    (medicine) =>
      getExpiryStatus(medicine.expiry_date) === "Near Expiry"
  ).length;

  const lowStockMedicines = medicines.filter(
    (medicine) => Number(medicine.quantity) <= 10
  );

  const expiryAlerts = medicines.filter(
    (medicine) =>
      getExpiryStatus(medicine.expiry_date) !== "Valid"
  );

// Automatically check expiry alerts every hour
useEffect(() => {
  const checkExpiryNotifications = () => {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const today = new Date().toLocaleDateString("en-CA");

    expiryAlerts.forEach((medicine) => {
      const status = getExpiryStatus(medicine.expiry_date);
      const notificationKey = `medicine-${medicine.id}-${today}`;

      if (!localStorage.getItem(notificationKey)) {
        new Notification("Medicine Expiry Reminder", {
          body: `${medicine.medicine_name} is ${status}. Expiry date: ${medicine.expiry_date}`,
        });

        localStorage.setItem(notificationKey, "sent");
      }
    });
  };

  checkExpiryNotifications();

  const timer = setInterval(
    checkExpiryNotifications,
    60 * 60 * 1000
  );

  return () => clearInterval(timer);
}, [medicines]);

  const handleEnableNotifications = async () => {
  if (!("Notification" in window)) {
    alert("Your browser does not support notifications.");
    return;
  }

  const permission = await Notification.requestPermission();

  if (permission !== "granted") {
    alert("Please allow notifications in your browser.");
    return;
  }

  if (expiryAlerts.length === 0) {
    alert("There are no expiry alerts right now.");
    return;
  }

  expiryAlerts.forEach((medicine) => {
    const status = getExpiryStatus(medicine.expiry_date);

    new Notification("Medicine Expiry Alert", {
      body: `${medicine.medicine_name} is ${status}. Expiry date: ${medicine.expiry_date}`,
    });
  });
};

  // Search and status filtering
  const filteredMedicines = medicines.filter((medicine) => {
    const matchesSearch = medicine.medicine_name
      .toLowerCase()
      .includes(search.toLowerCase());

    const status = getExpiryStatus(medicine.expiry_date);

    const matchesStatus =
      filterStatus === "All" || status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2>MediTrack</h2>
        <p>Medicine Management</p>

        <nav>
          <a href="#dashboard">Dashboard</a>
          <a href="#medicines">Medicines</a>
          <a href="#alerts">Expiry Alerts</a>
        </nav>
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div>
            <h1>Medicine Dashboard</h1>
            <p>Manage your medicine stock and expiry dates.</p>
          </div>

          <button className="add-btn" onClick={openAddForm}>
            + Add Medicine
          </button>
          <button
  className="refresh-btn"
  onClick={handleEnableNotifications}
>
  Enable Notifications
</button>
        </header>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        {/* Dashboard Cards */}
        <section className="stats-container" id="dashboard">
          <div className="stat-card">
            <h3>Total Medicines</h3>
            <h2>{medicines.length}</h2>
          </div>

          <div className="stat-card">
            <h3>Available Stock</h3>
            <h2>{totalStock}</h2>
          </div>

          <div className="stat-card">
            <h3>Near Expiry</h3>
            <h2>{nearExpiry}</h2>
          </div>

          <div className="stat-card">
            <h3>Expired</h3>
            <h2>{expired}</h2>
          </div>
          <div className="stat-card">
  <h3>Low Stock</h3>
  <h2>{lowStockMedicines.length}</h2>
</div>
        </section>

        {/* Add / Edit Medicine Form */}
        {showForm && (
          <section className="medicine-form">
            <h2>
              {editingId !== null ? "Edit Medicine" : "Add New Medicine"}
            </h2>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="medicine_name"
                placeholder="Medicine Name"
                value={form.medicine_name}
                onChange={handleChange}
                required
              />

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                <option value="Tablet">Tablet</option>
                <option value="Capsule">Capsule</option>
                <option value="Syrup">Syrup</option>
                <option value="Supplement">Supplement</option>
                <option value="Other">Other</option>
              </select>

              <input
                type="number"
                name="quantity"
                placeholder="Quantity"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                required
              />

              <label>Expiry Date</label>
              <input
                type="date"
                name="expiry_date"
                value={form.expiry_date}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="batch_number"
                placeholder="Batch Number"
                value={form.batch_number}
                onChange={handleChange}
              />

              <button type="submit" className="submit-btn">
                {editingId !== null ? "Update Medicine" : "Save Medicine"}
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
            </form>
          </section>
        )}

        {/* Search and Filter */}
        <section className="medicine-section" id="medicines">
          <div className="section-header">
            <h2>Medicine List</h2>

            <button
              className="refresh-btn"
              onClick={fetchMedicines}
            >
              Refresh
            </button>
          </div>

          <div className="filter-container">
            <input
              type="text"
              placeholder="Search medicine name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Medicines</option>
              <option value="Valid">Valid</option>
              <option value="Near Expiry">Near Expiry</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          {loading ? (
            <p>Loading medicines...</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Medicine Name</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Expiry Date</th>
                    <th>Batch Number</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.length === 0 ? (
                    <tr>
                      <td colSpan="8">No medicines found.</td>
                    </tr>
                  ) : (
                    filteredMedicines.map((medicine) => {
                      const status = getExpiryStatus(
                        medicine.expiry_date
                      );

                      return (
                        <tr key={medicine.id}>
                          <td>{medicine.id}</td>
                          <td>{medicine.medicine_name}</td>
                          <td>{medicine.category}</td>
                          <td>{medicine.quantity}</td>
                          <td>{medicine.expiry_date}</td>
                          <td>{medicine.batch_number}</td>
                          <td>
                            <span
                              className={`status ${status
                                .replace(" ", "-")
                                .toLowerCase()}`}
                            >
                              {status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="edit-btn"
                              onClick={() => handleEdit(medicine)}
                            >
                              Edit
                            </button>

                            <button
                              className="delete-btn"
                              onClick={() => handleDelete(medicine.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Expiry Alerts */}
        <section className="alert-section" id="alerts">
          <h2>Expiry Alerts</h2>

          {expiryAlerts.length === 0 ? (
            <p>No expiry alerts at the moment.</p>
          ) : (
            expiryAlerts.map((medicine) => (
              <div className="alert-item" key={medicine.id}>
                <strong>{medicine.medicine_name}</strong>
                <span>{medicine.expiry_date}</span>
                <span>
                  {getExpiryStatus(medicine.expiry_date)}
                </span>
              </div>
            ))
          )}
        </section>

        {/* Low Stock Alerts */}
        <section className="alert-section">
          <h2>Low Stock Alerts</h2>

          {lowStockMedicines.length === 0 ? (
            <p>No low-stock medicines.</p>
          ) : (
            lowStockMedicines.map((medicine) => (
              <div className="alert-item" key={medicine.id}>
                <strong>{medicine.medicine_name}</strong>
                <span>Remaining quantity: {medicine.quantity}</span>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
