import React from "react";
import { useFormContext } from "../FormContext";
import Forms from "./Forms";
import { Button, Space, Layout, Card } from 'antd';
import {
  InfoCircleOutlined, HomeOutlined, PictureOutlined, AppstoreOutlined, DollarOutlined
} from '@ant-design/icons';
import Sidebar from "../Dashboard/DashboardSettings";
import "../../Styles/PremiumManageItems.css";

const { Header, Content } = Layout;

const ManageItems = () => {
  const { activeTab, setActiveTab } = useFormContext();

  const tabs = [
    { key: "basic", label: "Basic Info", icon: <InfoCircleOutlined />, gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
    { key: "address", label: "Address", icon: <HomeOutlined />, gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
    { key: "media", label: "Media", icon: <PictureOutlined />, gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
    { key: "amenities", label: "Amenities", icon: <AppstoreOutlined />, gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" },
    { key: "price", label: "Price & Fees", icon: <DollarOutlined />, gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
  ];

  return (
    <Layout className="premium-manage-layout">
      <Sidebar />
      <Layout>
        <Header className="premium-manage-header">
          <div className="header-content">
            <h1 className="page-title">Manage Properties</h1>
            <p className="page-subtitle">Create and manage your property listings</p>
          </div>
        </Header>

        <Content className="premium-manage-content">
          <div className="manage-container">
            <Card className="premium-manage-card">
              <div className="tabs-container">
                <div className="premium-tabs">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      className={`premium-tab ${activeTab === tab.key ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab.key)}
                      style={{
                        background: activeTab === tab.key ? tab.gradient : 'transparent'
                      }}
                    >
                      <span className="tab-icon">{tab.icon}</span>
                      <span className="tab-label">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-container">
                <Forms />
              </div>
            </Card>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ManageItems;