
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaPlus, FaTimes, FaCheck, FaUniversity } from 'react-icons/fa';

const Banking = () => {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [activeTab, setActiveTab] = useState('transactions');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('transaction');
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [transRes, loansRes, customersRes] = await Promise.all([
        axios.get('/api/banking/transactions'),
        axios.get('/api/banking/loans'),
        axios.get('/api/customers')
      ]);
      setTransactions(transRes.data);
      setLoans(loansRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
        console.error('Error fetching data:', error);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'transaction') {
        await axios.post('/api/banking/transactions', formData);
      } else {
        await axios.post('/api/banking/loans', formData);
      }
      fetchData();
      setShowModal(false);
      setFormData({});
    } catch (error) {
        console.error('Error saving:', error);
      }
  };

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>Banking</span>
        </h1>
        <div className="toolbar">
          <div className="segmented-control" role="tablist" aria-label="Banking sections">
            <button 
              className={activeTab === 'transactions' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setActiveTab('transactions')}
              role="tab"
              aria-selected={activeTab === 'transactions'}>
              <FaUniversity />
              Transactions
            </button>
            <button 
              className={activeTab === 'loans' ? 'btn btn-primary' : 'btn btn-secondary'}
              onClick={() => setActiveTab('loans')}
              role="tab"
              aria-selected={activeTab === 'loans'}>
              <FaUniversity />
              Loans
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => {
              setModalType(activeTab === 'transactions' ? 'transaction' : 'loan');
              setShowModal(true);
            }}>
            <FaPlus />
            Add {activeTab === 'transactions' ? 'Transaction' : 'Loan'}
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {activeTab === 'transactions' ? (
                  <>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </>
                ) : (
                  <>
                    <th>Customer</th>
                    <th>Loan Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {activeTab === 'transactions' ? (
                transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      No transactions yet!
                    </td>
                  </tr>
                ) : (
                  transactions.map(t => (
                    <tr key={t._id}>
                      <td className="text-strong">{t.customerId?.name || '-'}</td>
                      <td>
                        <span className="badge badge-warning">{t.transactionType}</span>
                      </td>
                      <td>Rs. {t.amount?.toLocaleString() || '-'}</td>
                      <td>
                        <span className={`badge ${t.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                          {t.status}
                        </span>
                      </td>
                      <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )
              ) : (
                loans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-cell">
                      No loans yet!
                    </td>
                  </tr>
                ) : (
                  loans.map(loan => (
                    <tr key={loan._id}>
                      <td className="text-strong">{loan.customerId?.name || '-'}</td>
                      <td>Rs. {loan.loanAmount?.toLocaleString() || '-'}</td>
                      <td>
                        <span className={`badge ${loan.status === 'active' ? 'badge-success' : 'badge-warning'}`}>
                          {loan.status}
                        </span>
                      </td>
                      <td>{new Date(loan.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add {modalType === 'transaction' ? 'Transaction' : 'Loan'}</h2>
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

              {modalType === 'transaction' ? (
                <>
                  <div className="form-group">
                    <label>Transaction Type</label>
                    <select
                      value={formData.transactionType || ''}
                      onChange={(e) => setFormData({ ...formData, transactionType: e.target.value })}
                      required>
                      <option value="">Select Type</option>
                      <option value="deposit">Deposit</option>
                      <option value="withdrawal">Withdrawal</option>
                      <option value="fundTransfer">Fund Transfer</option>
                      <option value="newAccount">New Account</option>
                      <option value="kyc">KYC</option>
                      <option value="apy">APY</option>
                      <option value="pmjjby">PMJJBY</option>
                      <option value="pmsby">PMSBY</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Amount</label>
                    <input
                      type="number"
                      value={formData.amount || ''}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label>Loan Amount</label>
                    <input
                      type="number"
                      value={formData.loanAmount || ''}
                      onChange={(e) => setFormData({ ...formData, loanAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Interest Rate (%)</label>
                    <input
                      type="number"
                      value={formData.interestRate || ''}
                      onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Tenure (months)</label>
                    <input
                      type="number"
                      value={formData.tenure || ''}
                      onChange={(e) => setFormData({ ...formData, tenure: e.target.value })}
                    />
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

export default Banking;
