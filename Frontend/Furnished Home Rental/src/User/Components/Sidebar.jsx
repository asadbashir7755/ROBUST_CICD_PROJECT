import React, { useContext, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../../Styles/Sidebar.css';
import { FaTimes, FaHome, FaEnvelope, FaCog, FaLayerGroup, FaStar, FaInfoCircle, FaClipboardList, FaUserCircle, FaSignInAlt } from 'react-icons/fa';
import { UserContext } from '../Context/UserContext';
import { fetchUserReservations } from './API/userreservations';

const Sidebar = ({ sidebar, showSidebar }) => {
  const { user, loading } = useContext(UserContext) || {};
  const navigate = useNavigate();
  const [hasReservations, setHasReservations] = useState(false);

  useEffect(() => {
    let mounted = true;
    if (user) {
      fetchUserReservations()
        .then(data => {
          const resArr = Array.isArray(data)
            ? data
            : (Array.isArray(data?.reservations) ? data.reservations : []);
          if (mounted) setHasReservations(resArr.length > 0);
        })
        .catch(() => {
          if (mounted) setHasReservations(false);
        });
    } else {
      setHasReservations(false);
    }
    return () => { mounted = false; };
  }, [user]);

  const handleLoginClick = () => {
    navigate('/login');
    showSidebar();
  };

  const handleManageProfileClick = () => {
    navigate('/profile');
    showSidebar();
  };

  const handleManageReservationsClick = () => {
    navigate('/userreservations');
    showSidebar();
  };

  return (
    <>
      <div className={sidebar ? 'sidebar-overlay active' : 'sidebar-overlay'} onClick={showSidebar}></div>
      <div className={sidebar ? 'sidebar active' : 'sidebar'}>
        <div className="sidebar-header">
          <div className="sidebar-brand">
            Menu
          </div>
          <FaTimes className="sidebar-close" onClick={showSidebar} />
        </div>

        <div className="sidebar-content">
          <ul className="sidebar-nav">
            <li className="sidebar-item">
              <NavLink className="sidebar-link" to="/" onClick={showSidebar}>
                <FaHome className="sidebar-icon" />
                <span className="sidebar-text">Home</span>
              </NavLink>
            </li>

            <li className="sidebar-item">
              <NavLink className="sidebar-link" to="/ourcollections" onClick={showSidebar}>
                <FaLayerGroup className="sidebar-icon" />
                <span className="sidebar-text">Our Collections</span>
              </NavLink>
            </li>

            <li className="sidebar-item">
              <NavLink className="sidebar-link" to="/featured" onClick={showSidebar}>
                <FaStar className="sidebar-icon" />
                <span className="sidebar-text">Featured</span>
              </NavLink>
            </li>

            <li className="sidebar-item">
              <NavLink className="sidebar-link" to="/about" onClick={showSidebar}>
                <FaInfoCircle className="sidebar-icon" />
                <span className="sidebar-text">About Us</span>
              </NavLink>
            </li>

            <li className="sidebar-item">
              <NavLink className="sidebar-link" to="/contactus" onClick={showSidebar}>
                <FaEnvelope className="sidebar-icon" />
                <span className="sidebar-text">Contact Us</span>
              </NavLink>
            </li>
          </ul>

          <div className="sidebar-divider"></div>

          <div className="sidebar-actions">
            {!loading && (
              user ? (
                <>
                  <button className="sidebar-action-btn primary" onClick={handleManageProfileClick}>
                    <FaUserCircle className="btn-icon" /> Manage Profile
                  </button>
                  {hasReservations && (
                    <button className="sidebar-action-btn secondary" onClick={handleManageReservationsClick}>
                      <FaClipboardList className="btn-icon" /> Reservations
                    </button>
                  )}
                </>
              ) : (
                <button className="sidebar-action-btn primary" onClick={handleLoginClick}>
                  <FaSignInAlt className="btn-icon" /> Login / Sign Up
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
