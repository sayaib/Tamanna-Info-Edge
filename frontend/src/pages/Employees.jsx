
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaPlus, FaTrash, FaCheckCircle, FaTimes } from 'react-icons/fa';

const getProfileImageSrc = (profileImage) => {
  if (!profileImage) {
    return '';
  }

  if (typeof profileImage === 'string') {
    return profileImage.startsWith('data:image/') ? profileImage : '';
  }

  if (!profileImage.data) {
    return '';
  }

  if (String(profileImage.data).startsWith('data:image/')) {
    return profileImage.data;
  }

  if (!profileImage.contentType) {
    return '';
  }

  return `data:${profileImage.contentType};base64,${profileImage.data}`;
};

const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';
};

const Employees = () => {
  const { user } = useContext(AuthContext);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    if (user) fetchEmployees();
  }, [user]);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('/api/employees');
      setEmployees(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
        console.error('Error fetching employees:', error);
        setEmployees([]);
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/employees', formData);
      fetchEmployees();
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', phone: '', address: '' });
    } catch (error) {
        console.error('Error saving employee:', error);
      }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await axios.delete(`/api/employees/${id}`);
        fetchEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  const handleAttendance = async (id, status) => {
    try {
      await axios.post(`/api/employees/${id}/attendance`, { status });
      fetchEmployees();
      alert('Attendance marked successfully!');
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert(`Error marking attendance: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>Employees</span>
        </h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FaPlus />
          Add Employee
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Work Count</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No employees found. Add your first employee!
                  </td>
                </tr>
              ) : (
                employees.map(emp => {
                  const profileImageSrc = getProfileImageSrc(emp.userId?.profileImage);

                  return (
                    <tr key={emp._id}>
                      <td>
                        <div className="employee-name-cell">
                          <div className="employee-table-avatar">
                            {profileImageSrc ? (
                              <img src={profileImageSrc} alt={`${emp.name} profile`} />
                            ) : (
                              <span>{getInitials(emp.name)}</span>
                            )}
                          </div>
                          <span className="text-strong">{emp.name}</span>
                        </div>
                      </td>
                      <td>{emp.email}</td>
                      <td>{emp.phone || '-'}</td>
                      <td>
                        <span className="badge badge-success">{emp.workCount}</span>
                      </td>
                      <td>
                        <div className="action-row">
                          <button className="btn btn-secondary btn-sm" onClick={() => handleAttendance(emp._id, 'present')}>
                            <FaCheckCircle />
                            Mark Present
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp._id)} aria-label={`Delete ${emp.name}`}>
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Employee</h2>
              <button className="modal-close" aria-label="Close modal" onClick={() => {
                  setShowModal(false);
                  setFormData({ name: '', email: '', password: '', phone: '', address: '' });
                }}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => {
                      setShowModal(false);
                      setFormData({ name: '', email: '', password: '', phone: '', address: '' });
                    }}>
                  <FaTimes />
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <FaPlus />
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Employees;
