import React, { useEffect, useState } from "react";
import { FaUsers, FaBox, FaClipboardList, FaEnvelope, FaCalendarCheck, FaChartLine } from "react-icons/fa";
import { FaArrowTrendUp } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { Layout, Card, Row, Col, Statistic } from 'antd';
import Sidebar from "./DashboardSettings";
import { fetchUsersStats, fetchItemsStats, fetchReservationsStats, fetchContactsStats } from "../Api/DashboardApi";
import "../../Styles/PremiumDashboard.css";

const { Header, Content } = Layout;

const PremiumStatCard = ({ title, value, icon: Icon, gradient, trend, onClick }) => {
  return (
    <Col xs={24} sm={12} lg={6}>
      <div className="premium-stat-card" style={{ background: gradient }} onClick={onClick}>
        <div className="stat-icon-wrapper">
          <Icon className="stat-icon" />
        </div>
        <div className="stat-content">
          <h3 className="stat-title">{title}</h3>
          <div className="stat-value">{value}</div>
          {trend && (
            <div className="stat-trend">
              <FaArrowTrendUp /> {trend}
            </div>
          )}
        </div>
        <div className="stat-overlay"></div>
      </div>
    </Col>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [usersCount, setUsersCount] = useState(0);
  const [itemsCount, setItemsCount] = useState(0);
  const [reservationsCount, setReservationsCount] = useState(0);
  const [contactsCount, setContactsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllStats = async () => {
      try {
        const [usersRes, itemsRes, reservationsRes, contactsRes] = await Promise.all([
          fetchUsersStats(),
          fetchItemsStats(),
          fetchReservationsStats(),
          fetchContactsStats()
        ]);

        setUsersCount(usersRes.usersCount || 0);
        setItemsCount(itemsRes.itemsCount || 0);
        setReservationsCount(reservationsRes.reservationsCount || 0);
        setContactsCount(contactsRes.contactsCount || 0);
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllStats();
  }, []);

  return (
    <Layout className="premium-dashboard-layout">
      <Sidebar />
      <Layout>
        <Header className="premium-dashboard-header">
          <div className="header-content">
            <div>
              <h1 className="dashboard-title">Admin Dashboard</h1>
              <p className="dashboard-subtitle">Welcome back! Here's what's happening today.</p>
            </div>
            <div className="header-stats">
              <FaChartLine className="header-icon" />
            </div>
          </div>
        </Header>

        <Content className="premium-dashboard-content">
          <div className="stats-container">
            <Row gutter={[24, 24]}>
              <PremiumStatCard
                title="Total Users"
                value={loading ? "..." : usersCount}
                icon={FaUsers}
                gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                trend="+12% this month"
                onClick={() => navigate("/manageusers")}
              />

              <PremiumStatCard
                title="Properties"
                value={loading ? "..." : itemsCount}
                icon={FaBox}
                gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
                trend="+8% this month"
                onClick={() => navigate("/ManageItems")}
              />

              <PremiumStatCard
                title="Reservations"
                value={loading ? "..." : reservationsCount}
                icon={FaCalendarCheck}
                gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
                trend="+23% this month"
                onClick={() => navigate("/ManageReservations")}
              />

              <PremiumStatCard
                title="Messages"
                value={loading ? "..." : contactsCount}
                icon={FaEnvelope}
                gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
                trend="+5 new"
                onClick={() => navigate("/ManageContacts")}
              />
            </Row>

            <Row gutter={[24, 24]} style={{ marginTop: '32px' }}>
              <Col xs={24} lg={12}>
                <Card className="premium-card">
                  <h3 className="card-title">Quick Actions</h3>
                  <div className="quick-actions">
                    <button className="action-btn" onClick={() => navigate("/ManageItems")}>
                      <FaBox /> Add New Property
                    </button>
                    <button className="action-btn" onClick={() => navigate("/ManageReservations")}>
                      <FaCalendarCheck /> View Reservations
                    </button>
                    <button className="action-btn" onClick={() => navigate("/manageusers")}>
                      <FaUsers /> Manage Users
                    </button>
                    <button className="action-btn" onClick={() => navigate("/ManageContacts")}>
                      <FaEnvelope /> Check Messages
                    </button>
                  </div>
                </Card>
              </Col>

              <Col xs={24} lg={12}>
                <Card className="premium-card">
                  <h3 className="card-title">Recent Activity</h3>
                  <div className="activity-list">
                    <div className="activity-item">
                      <div className="activity-icon" style={{ background: '#667eea' }}>
                        <FaUsers />
                      </div>
                      <div className="activity-content">
                        <p className="activity-title">New user registered</p>
                        <p className="activity-time">2 hours ago</p>
                      </div>
                    </div>
                    <div className="activity-item">
                      <div className="activity-icon" style={{ background: '#4facfe' }}>
                        <FaCalendarCheck />
                      </div>
                      <div className="activity-content">
                        <p className="activity-title">New reservation created</p>
                        <p className="activity-time">5 hours ago</p>
                      </div>
                    </div>
                    <div className="activity-item">
                      <div className="activity-icon" style={{ background: '#43e97b' }}>
                        <FaEnvelope />
                      </div>
                      <div className="activity-content">
                        <p className="activity-title">New contact message</p>
                        <p className="activity-time">1 day ago</p>
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default Dashboard;
