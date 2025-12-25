import React, { useEffect, useState, useRef } from "react";
import {
  Layout,
  Card,
  Spin,
  Empty,
  Tag,
  Row,
  Col,
  Typography,
  Alert,
  Space,
  Tabs,
} from "antd";
import {
  UserOutlined,
  CalendarOutlined,
  DollarOutlined,
  HomeOutlined,
  MailOutlined,
  PhoneOutlined,
  InfoCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { getAllReservations } from "../../Api/reservations";
import Sidebar from "../../Dashboard/DashboardSettings";
import "../../../Styles/PremiumReservations.css";

const { Header, Content } = Layout;
const { Text } = Typography;
const { TabPane } = Tabs;

function getStatusColor(status) {
  const statusColors = {
    pending: "orange",
    confirmed: "green",
    cancelled: "red",
    completed: "blue",
    booked: "cyan",
  };
  return statusColors[status?.toLowerCase()] || "default";
}

const statusTabs = [
  { key: "all", label: "All Reservations" },
  { key: "booked", label: "Booked" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const ReservationsPage = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const fetchReservations = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getAllReservations();
        setReservations(Array.isArray(data) ? data : []);
      } catch (error) {
        setError("Failed to load reservations");
      } finally {
        setLoading(false);
      }
    };
    fetchReservations();
  }, []);

  function getTabData(tabKey) {
    if (tabKey === "all") return reservations;
    return reservations.filter((res) => res.status?.toLowerCase() === tabKey);
  }

  function renderReservationCard(reservation) {
    const endDate = reservation.dates?.endDate || reservation.checkOutDate;
    const startDate = reservation.dates?.startDate || reservation.checkInDate;

    return (
      <Card key={reservation._id} className="premium-reservation-card">
        <div className="card-header">
          <div className="header-left">
            <Tag
              color={getStatusColor(reservation.status)}
              className="status-tag"
            >
              {reservation.status?.toUpperCase() || "UNKNOWN"}
            </Tag>
            <Text className="reservation-id">
              #{reservation.paymentIntentId?.substring(3, 9) ||
                reservation._id?.substring(0, 6) ||
                "Unknown"}
            </Text>
          </div>
          <div className="header-right">
            <Text type="secondary" className="created-date">
              <InfoCircleOutlined /> {reservation.createdAt
                ? new Date(reservation.createdAt).toLocaleDateString()
                : "N/A"}
            </Text>
          </div>
        </div>

        <Row gutter={[24, 24]} className="card-content">
          <Col xs={24} md={8}>
            <div className="info-section">
              <h4 className="section-title">
                <HomeOutlined /> Property
              </h4>
              <div className="info-item">
                <span className="label">Name:</span>
                <span className="value">{reservation.propertyId?.listingName || "N/A"}</span>
              </div>
              <div className="info-item">
                <span className="label">Address:</span>
                <span className="value">{reservation.propertyId?.address?.publicAddress || "N/A"}</span>
              </div>
              <div className="info-item">
                <span className="label">Price/Night:</span>
                <span className="value price">
                  <DollarOutlined /> {reservation.propertyId?.pricing?.pricePerNight
                    ? `$${reservation.propertyId.pricing.pricePerNight}`
                    : "N/A"}
                </span>
              </div>
            </div>
          </Col>

          <Col xs={24} md={8}>
            <div className="info-section">
              <h4 className="section-title">
                <UserOutlined /> Guest
              </h4>
              <div className="info-item">
                <span className="label">Name:</span>
                <span className="value">{reservation.user?.name || "Guest"}</span>
              </div>
              <div className="info-item">
                <span className="label"><MailOutlined /> Email:</span>
                <span className="value">
                  <a href={`mailto:${reservation.user?.email}`}>
                    {reservation.user?.email || "N/A"}
                  </a>
                </span>
              </div>
              <div className="info-item">
                <span className="label"><PhoneOutlined /> Phone:</span>
                <span className="value">{reservation.user?.phone || "N/A"}</span>
              </div>
              <div className="info-item">
                <span className="label">Guests:</span>
                <span className="value">{reservation.guests || 1}</span>
              </div>
            </div>
          </Col>

          <Col xs={24} md={8}>
            <div className="info-section">
              <h4 className="section-title">
                <CalendarOutlined /> Dates
              </h4>
              <div className="info-item">
                <span className="label">Check-in:</span>
                <span className="value">
                  {startDate ? new Date(startDate).toLocaleDateString() : "N/A"}
                </span>
              </div>
              <div className="info-item">
                <span className="label">Check-out:</span>
                <span className="value">
                  {endDate ? new Date(endDate).toLocaleDateString() : "N/A"}
                </span>
              </div>
              <div className="info-item">
                <span className="label">Total:</span>
                <span className="value price">
                  <DollarOutlined /> {reservation.totalAmount || "N/A"}
                </span>
              </div>
              <div className="info-item">
                <span className="label">Payment:</span>
                <span className="value">
                  {reservation.paymentIntentId ? "Paid" : "Pending"}
                </span>
              </div>
            </div>
          </Col>
        </Row>
      </Card>
    );
  }

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
        <p>Loading reservations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        message="Error"
        description={error}
        type="error"
        showIcon
        style={{ margin: 32 }}
      />
    );
  }

  return (
    <Layout className="premium-reservations-layout">
      <Sidebar />
      <Layout>
        <Header className="premium-reservations-header">
          <div className="header-content">
            <h1 className="page-title">
              <CalendarOutlined /> Manage Reservations
            </h1>
            <p className="page-subtitle">View and manage all property reservations</p>
          </div>
        </Header>

        <Content className="premium-reservations-content">
          <div className="reservations-container">
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">{reservations.length}</div>
                <div className="stat-label">Total</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{reservations.filter(r => r.status === 'booked').length}</div>
                <div className="stat-label">Booked</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{reservations.filter(r => r.status === 'completed').length}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{reservations.filter(r => r.status === 'cancelled').length}</div>
                <div className="stat-label">Cancelled</div>
              </div>
            </div>

            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              className="premium-tabs"
            >
              {statusTabs.map((tab) => (
                <TabPane tab={tab.label} key={tab.key}>
                  {getTabData(tab.key).length === 0 ? (
                    <Empty
                      description="No reservations found"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      className="empty-state"
                    />
                  ) : (
                    <Space direction="vertical" size="large" style={{ width: "100%" }}>
                      {getTabData(tab.key).map((res) => renderReservationCard(res))}
                    </Space>
                  )}
                </TabPane>
              ))}
            </Tabs>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ReservationsPage;
