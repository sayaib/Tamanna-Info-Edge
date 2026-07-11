
import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaUsers, FaExchangeAlt, FaShieldAlt, FaUserTie, FaChartLine, FaClock, FaWallet, FaFileAlt, FaUniversity } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    customers: 0,
    transactions: 0,
    policies: 0,
    employees: 0
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const requests = [
        axios.get('/api/customers'),
        axios.get('/api/banking/transactions'),
        axios.get('/api/lic/policies')
      ];

      if (user?.role === 'admin') {
        requests.push(axios.get('/api/employees'));
      }

      const [customersRes, transactionsRes, policiesRes, employeesRes] = await Promise.all(requests);
      setStats({
        customers: Array.isArray(customersRes.data) ? customersRes.data.length : 0,
        transactions: Array.isArray(transactionsRes.data) ? transactionsRes.data.length : 0,
        policies: Array.isArray(policiesRes.data) ? policiesRes.data.length : 0,
        employees: Array.isArray(employeesRes?.data) ? employeesRes.data.length : 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const statCards = [
    {
      label: 'Total Customers',
      value: stats.customers,
      icon: FaUsers,
      color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    {
      label: 'Transactions',
      value: stats.transactions,
      icon: FaExchangeAlt,
      color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    },
    {
      label: 'LIC Policies',
      value: stats.policies,
      icon: FaShieldAlt,
      color: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)'
    },
    {
      label: 'Employees',
      value: stats.employees,
      icon: FaUserTie,
      color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      adminOnly: true
    }
  ];

  const quickActions = [
    {
      title: 'Customer Directory',
      description: 'Manage customer profiles',
      icon: FaUsers,
      action: () => navigate('/customers')
    },
    {
      title: 'Banking Services',
      description: 'Record transactions',
      icon: FaUniversity,
      action: () => navigate('/banking')
    },
    {
      title: 'CSC Operations',
      description: 'Process government services',
      icon: FaFileAlt,
      action: () => navigate('/csc')
    },
    {
      title: 'LIC Desk',
      description: 'Policy & premium management',
      icon: FaShieldAlt,
      action: () => navigate('/lic')
    }
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <FaChartLine />
            Dashboard Overview
          </div>
          <h1 className="hero-title">
            Welcome back, <span className="accent-text">{user?.name}</span>!
          </h1>
          <p className="hero-description">
            Manage your banking, CSC, and LIC operations from a single, modern dashboard.
          </p>
          
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => navigate('/customers')}>
              <FaUsers />
              Add Customer
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/banking')}>
              <FaExchangeAlt />
              New Transaction
            </button>
          </div>

          <div className="hero-cards">
            <div className="hero-card">
              <div className="hero-card-icon">
                <FaWallet />
              </div>
              <div className="hero-card-content">
                <h5>Access Level</h5>
                <p>{user?.role === 'admin' ? 'Administrator' : 'Employee'}</p>
              </div>
            </div>
            <div className="hero-card">
              <div className="hero-card-icon">
                <FaClock />
              </div>
              <div className="hero-card-content">
                <h5>Last Updated</h5>
                <p>Just now</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <div className="stats-grid">
        {statCards
          .filter(card => !card.adminOnly || user?.role === 'admin')
          .map((card, index) => {
            const Icon = card.icon;
            return (
              <div key={index} className="stat-card">
                <div className="stat-icon" style={{ background: card.color }}>
                  <Icon style={{ color: 'white' }} />
                </div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-label">{card.label}</div>
              </div>
            );
          })}
      </div>

      {/* Quick Actions */}
      <section className="card">
        <h2 className="section-title">
          Quick Actions
        </h2>
        <div className="quick-actions">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button key={index} type="button" className="quick-action-btn" onClick={action.action}>
                <div className="quick-action-icon">
                  <Icon />
                </div>
                <h4>{action.title}</h4>
                <p>{action.description}</p>
              </button>
            );
          })}
        </div>
      </section>
    </Layout>
  );
};

export default Dashboard;
