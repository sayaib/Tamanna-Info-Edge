
import { useContext, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaChartLine, FaUniversity, FaFileAlt, FaShieldAlt } from 'react-icons/fa';

const formatDayKey = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString().slice(0, 10);
};

const formatChartLabel = (dayKey) => {
  return new Date(`${dayKey}T00:00:00`).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short'
  });
};

const addIncomeToDay = (accumulator, item, section) => {
  const dayKey = formatDayKey(item.createdAt);

  if (!dayKey) {
    return;
  }

  if (!accumulator[dayKey]) {
    accumulator[dayKey] = {
      dayKey,
      banking: 0,
      csc: 0,
      lic: 0
    };
  }

  accumulator[dayKey][section] += Number(item.amount || 0);
};

const Reports = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState({
    transactions: [],
    services: [],
    premiums: []
  });
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, selectedFilter, startDate, endDate]);

  const fetchData = async () => {
    try {
      const params = {};
      
      if (selectedFilter === 'custom') {
        if (startDate && endDate) {
          params.startDate = startDate;
          params.endDate = endDate;
        }
      } else if (selectedFilter !== 'all') {
        params.filter = selectedFilter;
      }

      const [transRes, servicesRes, premiumsRes] = await Promise.all([
        axios.get('/api/banking/transactions', { params }),
        axios.get('/api/csc', { params }),
        axios.get('/api/lic/premiums', { params })
      ]);
      setData({
        transactions: transRes.data,
        services: servicesRes.data,
        premiums: premiumsRes.data
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const totalIncome = [...data.transactions, ...data.services, ...data.premiums].reduce(
    (sum, item) => sum + (item.amount || 0),
    0
  );

  const cards = [
    {
      label: 'Total Income',
      value: `Rs. ${totalIncome.toLocaleString()}`,
      icon: FaChartLine,
      color: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    {
      label: 'Banking Entries',
      value: data.transactions.length,
      icon: FaUniversity,
      color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    },
    {
      label: 'CSC Services',
      value: data.services.length,
      icon: FaFileAlt,
      color: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    },
    {
      label: 'Premium Records',
      value: data.premiums.length,
      icon: FaShieldAlt,
      color: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'
    }
  ];

  const dayWiseIncome = (() => {
    const dailyIncome = {};

    data.transactions.forEach((item) => addIncomeToDay(dailyIncome, item, 'banking'));
    data.services.forEach((item) => addIncomeToDay(dailyIncome, item, 'csc'));
    data.premiums.forEach((item) => addIncomeToDay(dailyIncome, item, 'lic'));

    return Object.values(dailyIncome)
      .map((day) => ({
        ...day,
        total: day.banking + day.csc + day.lic
      }))
      .sort((firstDay, secondDay) => firstDay.dayKey.localeCompare(secondDay.dayKey));
  })();

  const maxDailySectionIncome = Math.max(
    1,
    ...dayWiseIncome.flatMap((day) => [day.banking, day.csc, day.lic])
  );

  const chartTotals = dayWiseIncome.reduce(
    (totals, day) => ({
      banking: totals.banking + day.banking,
      csc: totals.csc + day.csc,
      lic: totals.lic + day.lic
    }),
    { banking: 0, csc: 0, lic: 0 }
  );

  const getBarHeight = (amount) => {
    if (!amount) {
      return 0;
    }

    return Math.max(4, (amount / maxDailySectionIncome) * 100);
  };

  return (
    <Layout>
      <div className="page-header">
        <h1 className="page-title">
          <span>Reports</span>
        </h1>
      </div>

      <div className="card filter-panel">
        <div className="segmented-control" aria-label="Report date filters">
          <button
            className={selectedFilter === 'all' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setSelectedFilter('all')}
          >
            All
          </button>
          <button
            className={selectedFilter === 'today' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setSelectedFilter('today')}
          >
            Today
          </button>
          <button
            className={selectedFilter === 'thisWeek' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setSelectedFilter('thisWeek')}
          >
            This Week
          </button>
          <button
            className={selectedFilter === 'thisMonth' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setSelectedFilter('thisMonth')}
          >
            This Month
          </button>
          <button
            className={selectedFilter === 'custom' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setSelectedFilter('custom')}
          >
            Custom Range
          </button>
        </div>
        {selectedFilter === 'custom' && (
          <div className="filter-grid filter-grid-spaced">
            <label className="field">
              Start Date
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>
            <label className="field">
              End Date
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>
          </div>
        )}
      </div>

      <div className="stat-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div className="stat-icon" style={{ background: card.color }}>
                <Icon style={{ color: '#fff' }} />
              </div>
              <div className={`stat-value ${typeof card.value === 'string' ? 'stat-value-compact' : ''}`}>
                {card.value}
              </div>
              <div className="stat-label">{card.label}</div>
            </div>
          );
        })}
      </div>

      <div className="stack">
        <section className="card">
          <div className="chart-header">
            <div>
              <h2 className="section-title">Day-wise Section Income</h2>
              <p className="chart-subtitle">Compare daily income from Banking, CSC, and LIC premium records.</p>
            </div>
            <div className="chart-legend" aria-label="Chart legend">
              <span><i className="legend-dot legend-banking" /> Banking</span>
              <span><i className="legend-dot legend-csc" /> CSC</span>
              <span><i className="legend-dot legend-lic" /> LIC</span>
            </div>
          </div>

          {dayWiseIncome.length === 0 ? (
            <div className="chart-empty">No income data available for the selected period.</div>
          ) : (
            <>
              <div className="chart-summary-grid">
                <div>
                  <span>Banking</span>
                  <strong>Rs. {chartTotals.banking.toLocaleString()}</strong>
                </div>
                <div>
                  <span>CSC</span>
                  <strong>Rs. {chartTotals.csc.toLocaleString()}</strong>
                </div>
                <div>
                  <span>LIC</span>
                  <strong>Rs. {chartTotals.lic.toLocaleString()}</strong>
                </div>
              </div>

              <div className="bar-chart-scroll" role="img" aria-label="Day-wise income bar chart by section">
                <div className="bar-chart">
                  {dayWiseIncome.map((day) => (
                    <div className="bar-day" key={day.dayKey}>
                      <div className="bar-group">
                        <div
                          className="bar-segment bar-banking"
                          style={{ height: `${getBarHeight(day.banking)}%` }}
                          title={`Banking: Rs. ${day.banking.toLocaleString()}`}
                        />
                        <div
                          className="bar-segment bar-csc"
                          style={{ height: `${getBarHeight(day.csc)}%` }}
                          title={`CSC: Rs. ${day.csc.toLocaleString()}`}
                        />
                        <div
                          className="bar-segment bar-lic"
                          style={{ height: `${getBarHeight(day.lic)}%` }}
                          title={`LIC: Rs. ${day.lic.toLocaleString()}`}
                        />
                      </div>
                      <div className="bar-day-total">Rs. {day.total.toLocaleString()}</div>
                      <div className="bar-day-label">{formatChartLabel(day.dayKey)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        <div className="card">
          <h2 className="section-title">
            Recent Banking Transactions
          </h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.transactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-cell">
                      No banking transactions available.
                    </td>
                  </tr>
                ) : (
                  data.transactions.slice(0, 10).map((transaction) => (
                    <tr key={transaction._id}>
                      <td className="text-strong">{transaction.customerId?.name || '-'}</td>
                      <td>
                        <span className="badge badge-warning">{transaction.transactionType}</span>
                      </td>
                      <td>Rs. {transaction.amount?.toLocaleString() || '-'}</td>
                      <td>{new Date(transaction.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">Recent CSC Services</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.services.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="empty-cell">
                      No CSC service data available.
                    </td>
                  </tr>
                ) : (
                  data.services.slice(0, 10).map((service) => (
                    <tr key={service._id}>
                      <td className="text-strong">{service.customerId?.name || '-'}</td>
                      <td>
                        <span className="badge badge-warning">{service.serviceType}</span>
                      </td>
                      <td>Rs. {service.amount?.toLocaleString() || '-'}</td>
                      <td>{new Date(service.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Reports;
