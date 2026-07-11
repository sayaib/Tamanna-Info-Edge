
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaPlus, FaTimes, FaCheck, FaShieldAlt, FaCreditCard } from 'react-icons/fa';

const LIC = () => {
  const { user } = useContext(AuthContext);
  const [policies, setPolicies] = useState([]);
  const [premiums, setPremiums] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [activeTab, setActiveTab] = useState('policies');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('policy');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      const [policiesRes, premiumsRes, customersRes] = await Promise.all([
        axios.get('/api/lic/policies'),
        axios.get('/api/lic/premiums'),
        axios.get('/api/customers')
      ]);
      setPolicies(policiesRes.data);
      setPremiums(premiumsRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'policy') {
        await axios.post('/api/lic/policies', formData);
      } else {
        await axios.post('/api/lic/premiums', formData);
      }
      setShowModal(false);
      setFormData({});
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
    }
  };

  const summaryCards = [
    {
      label: 'Policies',
      value: policies.length,
      icon: FaShieldAlt,
      color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    },
    {
      label: 'Premium Records',
      value: premiums.length,
      icon: FaCreditCard,
      color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    }
  ];

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>LIC</span>
        </h1>
        <div className="toolbar">
          <div className="segmented-control" role="tablist" aria-label="LIC sections">
            <button
              className={activeTab === 'policies' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setActiveTab('policies')}
              role="tab"
              aria-selected={activeTab === 'policies'}
            >
              <FaShieldAlt />
              Policies
            </button>
            <button
              className={activeTab === 'premiums' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setActiveTab('premiums')}
              role="tab"
              aria-selected={activeTab === 'premiums'}
            >
              <FaCreditCard />
              Premiums
            </button>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setModalType(activeTab === 'policies' ? 'policy' : 'premium');
              setShowModal(true);
            }}
          >
            <FaPlus />
            Add {activeTab === 'policies' ? 'Policy' : 'Premium'}
          </button>
        </div>
      </div>

      <div className="stat-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div className="stat-icon" style={{ background: card.color }}>
                <Icon style={{ color: '#fff' }} />
              </div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {activeTab === 'policies' ? (
                  <>
                    <th>Customer</th>
                    <th>Policy Number</th>
                    <th>Plan Name</th>
                    <th>Premium Amount</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </>
                ) : (
                  <>
                    <th>Customer</th>
                    <th>Policy</th>
                    <th>Amount</th>
                    <th>Due Date</th>
                    <th>Status</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {activeTab === 'policies' ? (
                policies.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      No policies yet.
                    </td>
                  </tr>
                ) : (
                  policies.map((policy) => (
                    <tr key={policy._id}>
                      <td className="text-strong">{policy.customerId?.name || '-'}</td>
                      <td>{policy.policyNumber}</td>
                      <td>{policy.planName}</td>
                      <td>Rs. {policy.premiumAmount?.toLocaleString() || '-'}</td>
                      <td>{policy.dueDate ? new Date(policy.dueDate).toLocaleDateString() : '-'}</td>
                      <td>
                        <span
                          className={`badge ${
                            policy.status === 'active'
                              ? 'badge-success'
                              : policy.status === 'lapsed'
                                ? 'badge-danger'
                                : 'badge-warning'
                          }`}
                        >
                          {policy.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )
              ) : premiums.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No premium records yet.
                  </td>
                </tr>
              ) : (
                premiums.map((premium) => (
                  <tr key={premium._id}>
                    <td className="text-strong">{premium.customerId?.name || '-'}</td>
                    <td>{premium.policyId?.policyNumber || '-'}</td>
                    <td>Rs. {premium.amount?.toLocaleString() || '-'}</td>
                    <td>{premium.dueDate ? new Date(premium.dueDate).toLocaleDateString() : '-'}</td>
                    <td>
                      <span
                        className={`badge ${
                          premium.status === 'paid'
                            ? 'badge-success'
                            : premium.status === 'overdue'
                              ? 'badge-danger'
                              : 'badge-warning'
                        }`}
                      >
                        {premium.status}
                      </span>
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
              <h2>Add {modalType === 'policy' ? 'Policy' : 'Premium'}</h2>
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
                  required
                >
                  <option value="">Select Customer</option>
                  {customers.map((customer) => (
                    <option key={customer._id} value={customer._id}>
                      {customer.name} - {customer.mobileNumber}
                    </option>
                  ))}
                </select>
              </div>

              {modalType === 'policy' ? (
                <>
                  <div className="form-group">
                    <label>Policy Number</label>
                    <input
                      type="text"
                      value={formData.policyNumber || ''}
                      onChange={(e) => setFormData({ ...formData, policyNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Plan Name</label>
                    <input
                      type="text"
                      value={formData.planName || ''}
                      onChange={(e) => setFormData({ ...formData, planName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Premium Amount</label>
                    <input
                      type="number"
                      value={formData.premiumAmount || ''}
                      onChange={(e) => setFormData({ ...formData, premiumAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="date"
                      value={formData.dueDate || ''}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label>Policy</label>
                    <select
                      value={formData.policyId || ''}
                      onChange={(e) => setFormData({ ...formData, policyId: e.target.value })}
                      required
                    >
                      <option value="">Select Policy</option>
                      {policies.map((policy) => (
                        <option key={policy._id} value={policy._id}>
                          {policy.policyNumber} - {policy.planName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount</label>
                    <input
                      type="number"
                      value={formData.amount || ''}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="date"
                      value={formData.dueDate || ''}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={formData.status || 'pending'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                </>
              )}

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

export default LIC;
