
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaPlus, FaEdit, FaTrash, FaTimes, FaCheck } from 'react-icons/fa';

const Customers = () => {
  const { user } = useContext(AuthContext);
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    address: ''
  });

  useEffect(() => {
    if (user) fetchCustomers();
  }, [user]);

  const fetchCustomers = async () => {
    try {
      const res = await axios.get('/api/customers');
      setCustomers(res.data);
    } catch (error) {
        console.error('Error fetching customers:', error);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCustomer) {
        await axios.put(`/api/customers/${editingCustomer._id}`, formData);
      } else {
        await axios.post('/api/customers', formData);
      }
      fetchCustomers();
      setShowModal(false);
      setFormData({ name: '', mobileNumber: '', address: '' });
      setEditingCustomer(null);
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      mobileNumber: customer.mobileNumber,
      address: customer.address || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      try {
        await axios.delete(`/api/customers/${id}`);
        fetchCustomers();
      } catch (error) {
        console.error('Error deleting customer:', error);
      }
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>Customers</span>
        </h1>
        <button className="btn btn-primary" onClick={() => {
            setShowModal(true);
          }}>
          <FaPlus />
          Add Customer
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile Number</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    No customers found. Add your first customer!
                  </td>
                </tr>
              ) : (
                customers.map(customer => (
                  <tr key={customer._id}>
                    <td className="text-strong">{customer.name}</td>
                    <td>{customer.mobileNumber}</td>
                    <td>{customer.address || '-'}</td>
                    <td>
                      <div className="action-row">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(customer)} aria-label={`Edit ${customer.name}`}>
                          <FaEdit />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(customer._id)} aria-label={`Delete ${customer.name}`}>
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
              </h2>
              <button className="modal-close" aria-label="Close modal" onClick={() => {
                  setShowModal(false);
                  setEditingCustomer(null);
                  setFormData({ name: '', mobileNumber: '', address: '' });
                }}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Mobile Number</label>
                <input
                  type="text"
                  value={formData.mobileNumber}
                  onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                  placeholder="Enter mobile number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter address"
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                      setShowModal(false);
                      setEditingCustomer(null);
                      setFormData({ name: '', mobileNumber: '', address: '' });
                    }}>
                  <FaTimes />
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FaCheck />
                  {editingCustomer ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Customers;
