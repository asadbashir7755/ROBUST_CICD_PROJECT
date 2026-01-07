import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaClipboardList, FaInfoCircle, FaTimesCircle } from 'react-icons/fa';
import { Tooltip, Modal, message } from 'antd';
import { fetchUserReservations, cancelUserReservation } from './API/userreservations';
// import '../../Styles/userreservations.css';

// Helper to extract ISO date from MongoDB extended JSON
const getMongoDate = (dateObj) => {
  if (!dateObj) return '';
  if (typeof dateObj === 'string' || typeof dateObj === 'number') {
    return new Date(dateObj).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' });
  }
  if (dateObj.$date && dateObj.$date.$numberLong) {
    return new Date(Number(dateObj.$date.$numberLong)).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' });
  }
  if (dateObj.$date) {
    return new Date(dateObj.$date).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' });
  }
  return '';
};

const statusBadge = (status) => {
  let color = "secondary";
  let label = "N/A";
  if (status === 'confirmed' || status === 'booked') {
    color = "success";
    label = "Booked";
  } else if (status === 'pending') {
    color = "warning";
    label = "Pending";
  } else if (status === 'cancelled') {
    color = "danger";
    label = "Cancelled";
  } else if (status === 'completed') {
    color = "primary";
    label = "Completed";
  } else if (status) {
    label = status.charAt(0).toUpperCase() + status.slice(1);
  }
  return (
    <span className={`badge bg-${color}`}>
      {label}
    </span>
  );
};

const TABS = [
  { key: "all", label: "All Reservations" },
  { key: "booked", label: "Booked" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" }
];

const UserReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  const fetchReservations = () => {
    setLoading(true);
    fetchUserReservations()
      .then(data => {
        const resArr = Array.isArray(data)
          ? data
          : (Array.isArray(data?.reservations) ? data.reservations : []);
        setReservations(resArr);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load reservations.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleViewProperty = (propertyId) => {
    if (propertyId) navigate(`/propertywithid/${propertyId}`);
  };

  const handleCancelReservation = async (reservationId) => {
    setCancelLoading(true);
    try {
      await cancelUserReservation(reservationId);
      message.success('Reservation cancelled successfully!');
      setCancelId(null);
      fetchReservations();
    } catch (err) {
      message.error('Failed to cancel reservation.');
    } finally {
      setCancelLoading(false);
    }
  };

  const filteredReservations = reservations.filter(res => {
    if (activeTab === "all") return true;
    if (activeTab === "booked") return res.status === "booked";
    if (activeTab === "completed") return res.status === "completed";
    if (activeTab === "cancelled") return res.status === "cancelled";
    return true;
  });

  const renderPlaceholderReservations = () => {
    return Array(4).fill(0).map((_, index) => (
      <div key={`placeholder-${index}`} className="placeholder-card">
        <div className="placeholder-image" style={{ width: '60px', height: '60px' }}></div>
        <div style={{ flex: 1 }}>
          <div className="placeholder-title" style={{ width: '40%', height: '20px', marginBottom: '10px' }}></div>
          <div className="placeholder-dates" style={{ width: '30%', height: '15px' }}></div>
        </div>
      </div>
    ));
  };

  if (loading) return (
    <div className="user-reservations-container">
      <div className="container">
        <h2>Your Reservations</h2>
        <div className="mt-4">{renderPlaceholderReservations()}</div>
      </div>
    </div>
  );

  if (error) return <div className="user-reservations-container"><div className="alert alert-danger">{error}</div></div>;

  return (
    <div className="user-reservations-container">
      <div className="container user-reservations-page">
        <div className="reservations-card">
          <div className="reservations-header">
            <FaClipboardList />
            <h2>Your Reservations</h2>
          </div>

          <div className="tabs-container">
            <ul className="nav nav-tabs reservations-tabs">
              {TABS.map(tab => (
                <li className="nav-item" key={tab.key}>
                  <button
                    className={`nav-link ${activeTab === tab.key ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="reservations-body">
            <div className="table-responsive">
              <table className="table reservations-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Property</th>
                    <th>Dates</th>
                    <th>Guests</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Booked On</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReservations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center text-muted" style={{ padding: '40px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                          <FaClipboardList size={40} color="#ddd" />
                          <p>No reservations found for this status.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredReservations.map((res, idx) => {
                      const propertyId = res.propertyId?.$oid || res.propertyId || '';
                      const isBooked = res.status === 'booked';
                      return (
                        <tr key={res._id?.$oid || res._id}>
                          <td data-label="ID">
                            <Tooltip title={res._id?.$oid || res._id}>
                              <span className="monospace-text">{(res._id?.$oid || res._id)?.slice(-6).toUpperCase()}</span>
                            </Tooltip>
                          </td>
                          <td data-label="Property">
                            <Tooltip title={propertyId}>
                              <span className="monospace-text">{propertyId?.slice(-6).toUpperCase()}</span>
                            </Tooltip>
                          </td>
                          <td data-label="Dates">
                            <div style={{ display: 'flex', flexDirection: 'column', fontSize: '0.85rem' }}>
                              <span><strong>In:</strong> {getMongoDate(res.dates?.startDate)}</span>
                              <span><strong>Out:</strong> {getMongoDate(res.dates?.endDate)}</span>
                            </div>
                          </td>
                          <td data-label="Guests">{res.guests?.$numberInt || res.guests || 'N/A'}</td>
                          <td data-label="Status">{statusBadge(res.status)}</td>
                          <td data-label="Payment">
                            <Tooltip title={res.paymentIntentId || 'N/A'}>
                              <span className="monospace-text">{(res.paymentIntentId || 'N/A')?.slice(-4)}</span>
                            </Tooltip>
                          </td>
                          <td data-label="Booked On">{getMongoDate(res.createdAt)}</td>
                          <td className="text-center">
                            <div className="action-buttons">
                              {propertyId && (
                                <Tooltip title="View property details">
                                  <button className="btn-view-details" onClick={() => handleViewProperty(propertyId)}>
                                    <FaInfoCircle /> Details
                                  </button>
                                </Tooltip>
                              )}
                              {isBooked && (
                                <Tooltip title="Cancel this reservation">
                                  <button className="btn-cancel" onClick={() => setCancelId(res._id?.$oid || res._id)}>
                                    <FaTimesCircle /> Cancel
                                  </button>
                                </Tooltip>
                              )}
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
        </div>
      </div>

      <Modal
        open={!!cancelId}
        title="Cancel Reservation"
        okText="Yes, Cancel"
        okButtonProps={{ danger: true, loading: cancelLoading }}
        cancelText="No"
        onOk={() => handleCancelReservation(cancelId)}
        onCancel={() => setCancelId(null)}
        centered
      >
        <p className="cancel-modal-text">
          Are you sure you want to cancel this reservation? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default UserReservations;
