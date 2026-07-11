
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaPlus, FaTimes, FaCheck } from 'react-icons/fa';

const CSC = () => {
  const { user } = useContext(AuthContext);
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [servicesRes, customersRes] = await Promise.all([
        axios.get('/api/csc'),
        axios.get('/api/customers')
      ]);
      setServices(servicesRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
        console.error('Error fetching data:', error);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/csc', formData);
      fetchData();
      setShowModal(false);
      setFormData({});
    } catch (error) {
        console.error('Error saving service:', error);
      }
  };

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>CSC Services</span>
        </h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FaPlus />
          Add Service
        </button>
      </div>

      <div className="card">
        <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Service Type</th>
              <th>Service Name</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {services.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-cell">
                  No services yet!
                </td>
              </tr>
            ) : (
              services.map(s => (
                <tr key={s._id}>
                  <td className="text-strong">{s.customerId?.name || '-'}</td>
                  <td>
                    <span className="badge badge-warning">{s.serviceType}</span>
                  </td>
                  <td>{s.serviceName || '-'}</td>
                  <td>Rs. {s.amount?.toLocaleString() || '-'}</td>
                  <td>
                    <span className={`badge ${s.status === 'completed' ? 'badge-success' : s.status === 'inProgress' ? 'badge-warning' : 'badge-danger'}`}>
                      {s.status}
                    </span>
                  </td>
                  <td>{new Date(s.createdAt).toLocaleDateString()}</td>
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
            <h2>Add New CSC Service</h2>
            <button className="modal-close" aria-label="Close modal" onClick={() => setShowModal(false)}>
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Customer</label>
              <select
                value={formData.customerId || ''}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                required>
                <option value="">Select Customer</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.name} - {c.mobileNumber}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Service Type</label>
              <select
                value={formData.serviceType || ''}
                onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                required>
                <option value="">Select Type</option>
                <option value="panApply">PAN Apply</option>
                <option value="aadhaarWork">Aadhaar Work</option>
                <option value="voterWork">Voter Work</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Service Name</label>
              <input
                type="text"
                value={formData.serviceName || ''}
                onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                placeholder="Enter service name"
              />
            </div>

            <div className="form-group">
              <label>Amount</label>
              <input
                type="number"
                value={formData.amount || ''}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                value={formData.status || 'pending'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="inProgress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  <FaTimes />
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FaCheck />
                  Save
                </button>
            </div>
          </form>
        </div>
      </div>
    )}
    </Layout>
  );
};

export default CSC;
